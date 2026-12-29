<?php
/**
 * Mithaiwala theme.
 *
 * The site's own pages (home, shop, product, cart, wishlist, restaurants, menu,
 * catering, our story, policies) keep their addresses, e.g. /shop.html, and are
 * drawn by the same scripts as the static site. Products, prices, photos, the
 * cart, coupons, checkout, orders and accounts all come from WooCommerce.
 */
defined( 'ABSPATH' ) || exit;

define( 'MW_VER', '1.0.0' );
define( 'MW_DIR', get_template_directory() );
define( 'MW_URI', trailingslashit( get_template_directory_uri() ) );

// The theme needs WooCommerce. Without it, say so instead of breaking the site.
if ( ! class_exists( 'WooCommerce' ) ) {
	add_action( 'admin_notices', function () {
		echo '<div class="notice notice-error"><p><b>Mithaiwala theme:</b> please install and activate the <b>WooCommerce</b> plugin (Plugins &gt; Add New).</p></div>';
	} );
	add_action( 'template_redirect', function () {
		if ( ! is_admin() ) {
			wp_die( 'Our shop is being set up. Please check back soon.', 'Mithaiwala', array( 'response' => 503 ) );
		}
	} );
	return;
}

require MW_DIR . '/inc/data.php';
require MW_DIR . '/inc/routes.php';
require MW_DIR . '/inc/shop.php';
require MW_DIR . '/inc/forms.php';
require MW_DIR . '/inc/admin.php';
require MW_DIR . '/inc/setup.php';

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 480,
		'single_image_width'    => 800,
	) );
} );

/** The page being drawn from the theme's pages/ folder, or null for WordPress pages (checkout, My account ...). */
function mw_page() {
	return isset( $GLOBALS['mw_page'] ) ? $GLOBALS['mw_page'] : null;
}

add_filter( 'pre_get_document_title', function ( $title ) {
	$p = mw_page();
	return $p ? $p['title'] : $title;
} );

add_filter( 'body_class', function ( $classes ) {
	$p = mw_page();
	if ( $p ) {
		$classes = array_diff( $classes, array( 'blog', 'home' ) );
		$classes = array_merge( $classes, explode( ' ', $p['body'] ) );
	} else {
		$classes[] = 'page';
		$classes[] = 'woocommerce-page';
		$classes[] = 'mw-wp-page';
	}
	return array_unique( $classes );
} );

// The site's own pages carry WooCommerce class names (ul.products, li.product ...) and are fully styled by
// style.css, so WooCommerce's stylesheets stay off them; they would squeeze the product grid.
add_filter( 'woocommerce_enqueue_styles', function ( $styles ) {
	return mw_page() ? array() : $styles;
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'mw-fonts', 'https://api.fontshare.com/v2/css?f[]=gambetta@400,500,600,401,501&f[]=switzer@300,400,500,600&display=swap', array(), null );
	wp_enqueue_style( 'mw-fonts-hindi', 'https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&display=swap', array(), null );
	wp_enqueue_style( 'mw-style', MW_URI . 'assets/css/style.css', array(), mw_asset_ver( 'assets/css/style.css' ) );
	$deps = array( 'mw-style' );
	foreach ( array( 'woocommerce-general', 'woocommerce-layout', 'woocommerce-smallscreen' ) as $h ) {
		if ( wp_style_is( $h, 'registered' ) ) {
			$deps[] = $h;
		}
	}
	if ( ! mw_page() ) { // wp.css styles WooCommerce's own pages (checkout, My account) only.
		wp_enqueue_style( 'mw-wp', MW_URI . 'assets-wp/wp.css', $deps, mw_asset_ver( 'assets-wp/wp.css' ) );
	}

	wp_enqueue_script( 'mw-wp-cart', MW_URI . 'assets-wp/wp-cart.js', array(), mw_asset_ver( 'assets-wp/wp-cart.js' ), true );
	wp_add_inline_script( 'mw-wp-cart', 'window.MW_WP = ' . wp_json_encode( mw_client_config() ) . ';' . "\n" . 'window.MW_DATA = ' . wp_json_encode( mw_shop_data() ) . ';', 'before' );
	wp_enqueue_script( 'mw-main', MW_URI . 'assets/js/main.js', array( 'mw-wp-cart' ), mw_asset_ver( 'assets/js/main.js' ), true );

	$p = mw_page();
	if ( $p ) {
		foreach ( $p['scripts'] as $s ) {
			wp_enqueue_script( 'mw-' . $s, MW_URI . "assets/js/$s.js", array( 'mw-main' ), mw_asset_ver( "assets/js/$s.js" ), true );
		}
	}
} );

/** Version query strings from file times, so browsers load updated files. */
function mw_asset_ver( $rel ) {
	$f = MW_DIR . '/' . $rel;
	return file_exists( $f ) ? MW_VER . '.' . filemtime( $f ) : MW_VER;
}

/** Settings the site's scripts need: addresses, the Store API nonce, the cart as it is now, the signed-in customer. */
function mw_client_config() {
	$user = wp_get_current_user();
	$ship = mw_shipping_rules();
	return array(
		'home'       => trailingslashit( home_url( '/' ) ),
		'theme'      => MW_URI,
		'api'        => trailingslashit( rest_url( 'wc/store/v1' ) ),
		'nonce'      => wp_create_nonce( 'wc_store_api' ),
		'ajax'       => admin_url( 'admin-ajax.php' ),
		'formNonce'  => wp_create_nonce( 'mw_form' ),
		'cart'       => mw_cart_state(),
		'freeShipAt' => $ship['free'],
		'shipFee'    => $ship['fee'],
		'accountUrl' => wc_get_page_permalink( 'myaccount' ),
		'checkout'   => wc_get_checkout_url(),
		'logout'     => html_entity_decode( wp_logout_url( home_url( '/' ) ) ),
		'user'       => $user->exists() ? array( 'name' => $user->display_name, 'email' => $user->user_email ) : null,
	);
}

/** The cart in the shape the site's scripts read: item keys, WooCommerce product/variation ids, quantities, coupons. */
function mw_cart_state() {
	$state = array( 'items' => array(), 'coupons' => array(), 'discount' => 0 );
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return $state;
	}
	foreach ( WC()->cart->get_cart() as $key => $item ) {
		$state['items'][] = array(
			'key'      => $key,
			'id'       => $item['variation_id'] ? (int) $item['variation_id'] : (int) $item['product_id'],
			'quantity' => (int) $item['quantity'],
		);
	}
	$state['coupons']  = array_values( WC()->cart->get_applied_coupons() );
	$state['discount'] = (float) WC()->cart->get_discount_total();
	return $state;
}
