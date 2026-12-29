<?php
/**
 * window.MW_DATA for the site's scripts, built from WooCommerce products and categories.
 * Same shape as the static site's assets/js/products.js, plus WooCommerce ids.
 */
defined( 'ABSPATH' ) || exit;

const MW_DATA_CACHE = 'mw_shop_data_v2';

function mw_img( $id, $size ) {
	$s = $id ? wp_get_attachment_image_src( $id, $size ) : false;
	return $s ? $s[0] : '';
}

/** "Available in store only" (kulfi): shown on the site, but can't be added to the cart. */
function mw_store_only( $product ) {
	if ( is_numeric( $product ) ) {
		$product = wc_get_product( $product );
	}
	if ( ! $product ) {
		return false;
	}
	if ( $product->get_parent_id() ) {
		$product = wc_get_product( $product->get_parent_id() );
	}
	return $product && 'yes' === $product->get_meta( '_mw_store_only' );
}

/** The product's category on the site: its first category other than "Uncategorized". */
function mw_primary_cat( $product_id ) {
	$default = (int) get_option( 'default_product_cat' );
	$terms   = get_the_terms( $product_id, 'product_cat' );
	if ( ! $terms || is_wp_error( $terms ) ) {
		return '';
	}
	foreach ( $terms as $t ) {
		if ( (int) $t->term_id !== $default ) {
			return $t->slug;
		}
	}
	return $terms[0]->slug;
}

/** A variation's option label, e.g. "500 g". */
function mw_variation_label( $variation ) {
	$labels = array();
	foreach ( $variation->get_attributes() as $key => $value ) {
		if ( taxonomy_exists( $key ) ) {
			$term  = get_term_by( 'slug', $value, $key );
			$value = $term ? $term->name : $value;
		}
		$labels[] = $value;
	}
	return implode( ' ', array_filter( $labels ) );
}

function mw_shop_data() {
	$cached = get_transient( MW_DATA_CACHE );
	if ( is_array( $cached ) ) {
		return $cached;
	}
	$default = (int) get_option( 'default_product_cat' );
	$cats    = array();
	$terms   = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false, 'menu_order' => 'ASC', 'exclude' => $default ? array( $default ) : array() ) );
	foreach ( is_wp_error( $terms ) ? array() : $terms as $t ) {
		$thumb  = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
		$cats[] = array(
			'slug'  => $t->slug,
			'name'  => html_entity_decode( $t->name ),
			'blurb' => html_entity_decode( wp_strip_all_tags( $t->description ), ENT_QUOTES ),
			'image' => $thumb ? mw_img( $thumb, 'large' ) : MW_URI . 'assets/images/categories/' . $t->slug . '.svg',
		);
	}

	$products = array();
	$list     = wc_get_products( array( 'status' => 'publish', 'limit' => -1, 'orderby' => array( 'menu_order' => 'ASC', 'title' => 'ASC' ), 'type' => array( 'simple', 'variable' ) ) );
	foreach ( $list as $p ) {
		$img = $p->get_image_id();
		$row = array(
			'id'          => $p->get_slug(),
			'wcId'        => $p->get_id(),
			'name'        => html_entity_decode( $p->get_name() ),
			'category'    => mw_primary_cat( $p->get_id() ),
			'price'       => (float) $p->get_price(),
			'image'       => $img ? mw_img( $img, 'large' ) : wc_placeholder_img_src( 'large' ),
			'thumb'       => $img ? mw_img( $img, 'woocommerce_thumbnail' ) : null,
			'gallery'     => array_values( array_filter( array_map( function ( $g ) { return mw_img( $g, 'large' ); }, $p->get_gallery_image_ids() ) ) ),
			'storeOnly'   => mw_store_only( $p ),
			'short'       => trim( html_entity_decode( wp_strip_all_tags( $p->get_short_description() ), ENT_QUOTES ) ),
			'description' => trim( html_entity_decode( wp_strip_all_tags( $p->get_description() ), ENT_QUOTES ) ),
			'shelfLife'   => $p->get_meta( '_mw_shelf_life' ) ? $p->get_meta( '_mw_shelf_life' ) : null,
			'badge'       => $p->get_meta( '_mw_badge' ) ? $p->get_meta( '_mw_badge' ) : null,
			'featured'    => $p->get_featured(),
			'options'     => null,
		);
		if ( $p->is_type( 'variable' ) ) {
			$attrs  = array_keys( $p->get_variation_attributes() );
			$values = array();
			foreach ( $p->get_children() as $vid ) {
				$v = wc_get_product( $vid );
				if ( ! $v || '' === $v->get_price() || 'publish' !== $v->get_status() ) {
					continue;
				}
				$values[] = array( 'label' => mw_variation_label( $v ), 'price' => (float) $v->get_price(), 'vid' => $vid );
			}
			if ( ! $values ) {
				continue;
			}
			$row['options'] = array( 'label' => $attrs ? wc_attribute_label( $attrs[0], $p ) : 'Option', 'values' => $values );
			$row['price']   = min( wp_list_pluck( $values, 'price' ) );
		} elseif ( '' === $p->get_price() ) {
			continue;
		}
		$products[] = $row;
	}

	$data = array( 'categories' => $cats, 'products' => $products );
	set_transient( MW_DATA_CACHE, $data, DAY_IN_SECONDS );
	return $data;
}

function mw_flush_data() {
	delete_transient( MW_DATA_CACHE );
}
foreach ( array( 'save_post_product', 'woocommerce_update_product', 'woocommerce_new_product', 'woocommerce_update_product_variation', 'woocommerce_delete_product', 'woocommerce_trash_product', 'created_product_cat', 'edited_product_cat', 'delete_product_cat', 'woocommerce_product_set_stock_status', 'woocommerce_variation_set_stock_status' ) as $hook ) {
	add_action( $hook, 'mw_flush_data' );
}
add_action( 'deleted_post', 'mw_flush_data' );
add_action( 'updated_term_meta', 'mw_flush_data' );
