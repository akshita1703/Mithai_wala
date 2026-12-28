<?php
/**
 * Addresses. The site's pages keep their static-site addresses (/shop.html, /product.html?id=kaju-barfi ...),
 * so every link in the pages and scripts works unchanged. WooCommerce's own product, category, shop and cart
 * addresses send visitors to those pages; checkout and My account stay WooCommerce pages.
 */
defined( 'ABSPATH' ) || exit;

const MW_ROUTES = 'index|shop|product|cart|wishlist|catering|restaurants|restaurant-menu|about|policies|checkout|account';

function mw_rewrite_rules() {
	add_rewrite_rule( '^(' . MW_ROUTES . ')\.html$', 'index.php?mw_page=$matches[1]', 'top' );
}
add_action( 'init', 'mw_rewrite_rules' );

add_action( 'after_switch_theme', function () {
	mw_rewrite_rules();
	flush_rewrite_rules();
} );

add_filter( 'query_vars', function ( $vars ) {
	$vars[] = 'mw_page';
	return $vars;
} );

function mw_manifest() {
	static $m = null;
	if ( null === $m ) {
		$m = include MW_DIR . '/pages/manifest.php';
	}
	return $m;
}

/** Link to one of the site's pages, e.g. mw_url( 'shop.html?cat=namkeen' ). */
function mw_url( $path = '' ) {
	return home_url( '/' . ltrim( $path, '/' ) );
}

add_action( 'template_redirect', function () {
	$name = get_query_var( 'mw_page' );

	if ( ! $name ) {
		if ( is_product() ) {
			wp_safe_redirect( mw_url( 'product.html?id=' . get_post_field( 'post_name', get_queried_object_id() ) ), 301 );
			exit;
		}
		if ( is_product_category() ) {
			wp_safe_redirect( mw_url( 'shop.html?cat=' . get_queried_object()->slug ), 301 );
			exit;
		}
		if ( is_shop() || is_product_taxonomy() ) {
			wp_safe_redirect( mw_url( 'shop.html' ), 301 );
			exit;
		}
		if ( is_cart() ) {
			wp_safe_redirect( mw_url( 'cart.html' ) );
			exit;
		}
		if ( is_front_page() && ( is_home() || 'posts' === get_option( 'show_on_front' ) || (int) get_option( 'page_on_front' ) === get_queried_object_id() ) && ! is_paged() ) {
			$name = 'index';
		}
	}
	if ( 'checkout' === $name ) {
		wp_safe_redirect( wc_get_checkout_url() );
		exit;
	}
	if ( 'account' === $name ) {
		wp_safe_redirect( wc_get_page_permalink( 'myaccount' ) );
		exit;
	}
	$pages = mw_manifest();
	if ( ! $name || ! isset( $pages[ $name ] ) ) {
		return;
	}
	global $wp_query;
	$wp_query->is_404 = false;
	$GLOBALS['mw_page']         = $pages[ $name ];
	$GLOBALS['mw_page']['name'] = $name;
	status_header( 200 );
	get_header();
	include MW_DIR . "/pages/$name.php";
	get_footer();
	exit;
}, 1 );

// WooCommerce links (emails, My account orders, admin "View product") point at the site's own pages.
add_filter( 'post_type_link', function ( $link, $post ) {
	return 'product' === $post->post_type && 'publish' === $post->post_status ? mw_url( 'product.html?id=' . $post->post_name ) : $link;
}, 10, 2 );
add_filter( 'term_link', function ( $link, $term, $taxonomy ) {
	return 'product_cat' === $taxonomy ? mw_url( 'shop.html?cat=' . $term->slug ) : $link;
}, 10, 3 );
add_filter( 'woocommerce_get_cart_url', function () {
	return mw_url( 'cart.html' );
} );
add_filter( 'woocommerce_return_to_shop_redirect', function () {
	return mw_url( 'shop.html' );
} );
add_filter( 'woocommerce_continue_shopping_redirect', function () {
	return mw_url( 'shop.html' );
} );
