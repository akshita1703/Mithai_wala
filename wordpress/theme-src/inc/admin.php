<?php
/** Extra product fields in the WooCommerce product editor: badge, shelf life, store only. */
defined( 'ABSPATH' ) || exit;

add_action( 'woocommerce_product_options_general_product_data', function () {
	echo '<div class="options_group">';
	woocommerce_wp_text_input( array( 'id' => '_mw_badge', 'label' => 'Badge', 'description' => 'Small label on the product card, e.g. New or Bestseller. Leave empty for none.', 'desc_tip' => true ) );
	woocommerce_wp_text_input( array( 'id' => '_mw_shelf_life', 'label' => 'Shelf life', 'description' => 'Shown on the product page, e.g. 7 days, refrigerated.', 'desc_tip' => true ) );
	woocommerce_wp_checkbox( array( 'id' => '_mw_store_only', 'label' => 'Available in store only', 'description' => 'Shown on the site but can’t be ordered online (used for kulfi).' ) );
	echo '</div>';
} );

add_action( 'woocommerce_admin_process_product_object', function ( $product ) {
	foreach ( array( '_mw_badge', '_mw_shelf_life' ) as $key ) {
		if ( isset( $_POST[ $key ] ) ) {
			$product->update_meta_data( $key, sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) );
		}
	}
	$product->update_meta_data( '_mw_store_only', isset( $_POST['_mw_store_only'] ) ? 'yes' : 'no' );
} );
