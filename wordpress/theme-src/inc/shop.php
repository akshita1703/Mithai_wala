<?php
/**
 * Shop rules from the client: delivery minimums, kulfi in store only, free delivery above $80,
 * the damage notice, and the checkout's delivery date, occasion and gift note.
 */
defined( 'ABSPATH' ) || exit;

/** Categories sold by weight that count towards the sweets minimum. */
function mw_sweet_cats() {
	return apply_filters( 'mw_sweet_categories', array( 'ladoo', 'barfi', 'bengali', 'dry-fruit', 'peda-halwa' ) );
}
const MW_MIN_SWEETS_KG    = 2;
const MW_MIN_NAMKEEN_PACK = 3;
const MW_DAMAGE_NOTE      = 'Sweets can get damaged during delivery, and we are not responsible for any damage in transit.';

/* ---------- Kulfi: available in store only ---------- */
add_filter( 'woocommerce_is_purchasable', function ( $ok, $product ) {
	return $ok && ! mw_store_only( $product );
}, 10, 2 );
add_filter( 'woocommerce_variation_is_purchasable', function ( $ok, $variation ) {
	return $ok && ! mw_store_only( $variation );
}, 10, 2 );

/* ---------- Delivery minimums: 2 kg of sweets, 3 packets of namkeen ---------- */
function mw_cart_minimums() {
	$kg = 0;
	$packs = 0;
	$has_sweets = false;
	$has_namkeen = false;
	if ( ! WC()->cart ) {
		return array();
	}
	foreach ( WC()->cart->get_cart() as $item ) {
		$cat   = mw_primary_cat( $item['product_id'] );
		$label = ! empty( $item['variation'] ) ? implode( ' ', array_values( $item['variation'] ) ) : '';
		$qty   = (int) $item['quantity'];
		if ( in_array( $cat, mw_sweet_cats(), true ) ) {
			$has_sweets = true;
			if ( preg_match( '/([\d.]+)\s*(kg|g)\b/i', $label, $m ) ) {
				$kg += ( 'kg' === strtolower( $m[2] ) ? (float) $m[1] : (float) $m[1] / 1000 ) * $qty;
			}
		} elseif ( 'namkeen' === $cat ) {
			$has_namkeen = true;
			$packs += ( preg_match( '/^(\d+)\s*packs?/i', $label, $m ) ? (int) $m[1] : 1 ) * $qty;
		}
	}
	$fmt = function ( $n ) { return ( round( $n * 100 ) / 100 ) . ' kg'; };
	$out = array();
	if ( $has_sweets && $kg < MW_MIN_SWEETS_KG - 1e-9 ) {
		$out[] = sprintf( 'Sweets: minimum %s for delivery. You have %s, so add %s more.', $fmt( MW_MIN_SWEETS_KG ), $fmt( $kg ), $fmt( MW_MIN_SWEETS_KG - $kg ) );
	}
	if ( $has_namkeen && $packs < MW_MIN_NAMKEEN_PACK ) {
		$out[] = sprintf( 'Namkeen: minimum %d packets for delivery. You have %d, so add %d more.', MW_MIN_NAMKEEN_PACK, $packs, MW_MIN_NAMKEEN_PACK - $packs );
	}
	return $out;
}
// Runs on the checkout page and again when the order is placed, so an order under the minimum can't go through.
add_action( 'woocommerce_check_cart_items', function () {
	foreach ( mw_cart_minimums() as $msg ) {
		wc_add_notice( $msg . ' <a href="' . esc_url( mw_url( 'shop.html' ) ) . '">Keep shopping</a>', 'error' );
	}
} );

/* ---------- Delivery: free above the free-delivery amount, so hide the flat rate then ---------- */
add_filter( 'woocommerce_package_rates', function ( $rates ) {
	$free = array_filter( $rates, function ( $r ) { return 'free_shipping' === $r->get_method_id(); } );
	return $free ? $free : $rates;
}, 100 );

/** Free-delivery amount and delivery fee from the New Zealand shipping zone, for the free-delivery meter. */
function mw_shipping_rules() {
	$rules = get_transient( 'mw_ship_rules' );
	if ( is_array( $rules ) ) {
		return $rules;
	}
	$rules = array( 'free' => 80, 'fee' => 10 );
	if ( class_exists( 'WC_Shipping_Zones' ) ) {
		foreach ( WC_Shipping_Zones::get_zones() as $z ) {
			foreach ( $z['shipping_methods'] as $m ) {
				if ( 'yes' !== $m->enabled ) {
					continue;
				}
				if ( 'free_shipping' === $m->id && is_numeric( $m->get_option( 'min_amount' ) ) ) {
					$rules['free'] = (float) $m->get_option( 'min_amount' );
				}
				if ( 'flat_rate' === $m->id && is_numeric( $m->get_option( 'cost' ) ) ) {
					$rules['fee'] = (float) $m->get_option( 'cost' );
				}
			}
			break; // the first zone (New Zealand)
		}
	}
	set_transient( 'mw_ship_rules', $rules, HOUR_IN_SECONDS );
	return $rules;
}
add_action( 'woocommerce_shipping_zone_method_status_toggled', function () { delete_transient( 'mw_ship_rules' ); } );
add_action( 'woocommerce_update_options_shipping', function () { delete_transient( 'mw_ship_rules' ); } );
add_action( 'update_option', function ( $option ) {
	if ( 0 === strpos( $option, 'woocommerce_free_shipping_' ) || 0 === strpos( $option, 'woocommerce_flat_rate_' ) ) {
		delete_transient( 'mw_ship_rules' );
	}
} );

/* ---------- Checkout fields ---------- */
add_filter( 'woocommerce_checkout_fields', function ( $fields ) {
	unset( $fields['billing']['billing_company'], $fields['shipping']['shipping_company'] );
	$fields['order'] = array(
		'mw_delivery_date' => array(
			'type'              => 'date',
			'label'             => 'Preferred delivery date',
			'required'          => false,
			'class'             => array( 'form-row-first' ),
			'custom_attributes' => array( 'min' => wp_date( 'Y-m-d' ) ),
			'priority'          => 10,
		),
		'mw_occasion'      => array(
			'type'     => 'select',
			'label'    => 'Occasion',
			'required' => false,
			'class'    => array( 'form-row-last' ),
			'options'  => array_combine( mw_occasions(), mw_occasions() ),
			'priority' => 20,
		),
	) + $fields['order'];
	if ( isset( $fields['order']['order_comments'] ) ) {
		$fields['order']['order_comments']['label']       = 'Gift note (we’ll handwrite it)';
		$fields['order']['order_comments']['placeholder'] = 'Wishing you a sweet Diwali…';
		$fields['order']['order_comments']['priority']    = 30;
	}
	return $fields;
} );
function mw_occasions() {
	return array( 'Just because', 'Diwali', 'Wedding', 'Raksha Bandhan', 'Birthday', 'Anniversary', 'Eid', 'Christmas', 'Corporate gift' );
}
add_filter( 'woocommerce_enable_order_notes_field', '__return_true' );
add_filter( 'woocommerce_checkout_posted_data', function ( $data ) {
	if ( ! empty( $data['mw_delivery_date'] ) && $data['mw_delivery_date'] < wp_date( 'Y-m-d' ) ) {
		wc_add_notice( 'Please choose a delivery date from today onwards.', 'error' );
	}
	return $data;
} );
add_action( 'woocommerce_checkout_create_order', function ( $order, $data ) {
	if ( ! empty( $data['mw_delivery_date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', $data['mw_delivery_date'] ) ) {
		$order->update_meta_data( '_mw_delivery_date', $data['mw_delivery_date'] );
	}
	if ( ! empty( $data['mw_occasion'] ) && in_array( $data['mw_occasion'], mw_occasions(), true ) ) {
		$order->update_meta_data( '_mw_occasion', $data['mw_occasion'] );
	}
}, 10, 2 );

function mw_order_extras( $order ) {
	$out  = array();
	$date = $order->get_meta( '_mw_delivery_date' );
	if ( $date ) {
		$out['Preferred delivery date'] = wp_date( 'l j F Y', strtotime( $date . ' 12:00' ) );
	}
	if ( $order->get_meta( '_mw_occasion' ) ) {
		$out['Occasion'] = $order->get_meta( '_mw_occasion' );
	}
	return $out;
}
add_action( 'woocommerce_admin_order_data_after_shipping_address', function ( $order ) {
	foreach ( mw_order_extras( $order ) as $k => $v ) {
		echo '<p><strong>' . esc_html( $k ) . ':</strong> ' . esc_html( $v ) . '</p>';
	}
} );
add_filter( 'woocommerce_email_order_meta_fields', function ( $fields, $sent_to_admin, $order ) {
	foreach ( mw_order_extras( $order ) as $k => $v ) {
		$fields[] = array( 'label' => $k, 'value' => $v );
	}
	return $fields;
}, 10, 3 );
add_action( 'woocommerce_order_details_after_order_table', function ( $order ) {
	$extras = mw_order_extras( $order );
	if ( $extras ) {
		echo '<ul class="mw-order-extras">';
		foreach ( $extras as $k => $v ) {
			echo '<li><b>' . esc_html( $k ) . ':</b> ' . esc_html( $v ) . '</li>';
		}
		echo '</ul>';
	}
} );

/* ---------- Notices on the checkout ---------- */
add_action( 'woocommerce_review_order_before_submit', function () {
	echo '<p class="form-note damage-note">' . esc_html( MW_DAMAGE_NOTE ) . '</p>';
} );
add_action( 'woocommerce_review_order_after_submit', function () {
	echo '<p class="form-note" style="text-align:center;margin-top:12px">Secure checkout · Freshness guaranteed</p>';
} );
add_filter( 'woocommerce_order_button_text', function () {
	return 'Place order';
} );

// Orders are delivered to the billing address, so call it the delivery details.
add_filter( 'gettext_woocommerce', function ( $text, $original ) {
	if ( 'Billing details' === $original || 'Billing &amp; Shipping' === $original ) {
		return 'Delivery details';
	}
	if ( 'Additional information' === $original ) {
		return 'Make it special';
	}
	return $text;
}, 10, 2 );

// Under the minimum, the checkout page sends shoppers back to the cart, which says what to add.
add_action( 'template_redirect', function () {
	if ( is_checkout() && ! is_wc_endpoint_url() && empty( $_POST ) && WC()->cart && ! WC()->cart->is_empty() && mw_cart_minimums() ) {
		wp_safe_redirect( mw_url( 'cart.html' ) );
		exit;
	}
}, 5 );

// "Continue as guest" on the sign-in page, as on the site's account page: no account is needed to order.
add_action( 'woocommerce_before_customer_login_form', function () {
	echo '<div class="guest-card"><div><span class="eyebrow">No account needed</span><h2>Checkout as a guest</h2><p class="muted">Order without signing in. Just add your delivery details at checkout.</p></div><a class="btn btn--gold" href="checkout.html">Continue as guest</a></div>';
} );
