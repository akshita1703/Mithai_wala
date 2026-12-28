<?php
/**
 * Appearance > Mithaiwala setup: one click sets up the shop.
 *  1. WooCommerce settings: NZ dollars, New Zealand only, guest checkout, account sign-up, no tax.
 *  2. Delivery: New Zealand zone, $10 flat rate, free above $80.
 *  3. Coupons MITHAI10 and FESTIVE20, bank transfer payments, the classic checkout and My account pages.
 *  4. Categories and all products with their photos (in small batches, so slow servers don't time out).
 * It's safe to run again: anything that already exists is left as it is.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', function () {
	add_theme_page( 'Mithaiwala setup', 'Mithaiwala setup', 'manage_woocommerce', 'mithaiwala-setup', 'mw_setup_page' );
} );

add_action( 'admin_notices', function () {
	if ( get_option( 'mw_setup_done' ) || ! current_user_can( 'manage_woocommerce' ) || ( isset( $_GET['page'] ) && 'mithaiwala-setup' === $_GET['page'] ) ) {
		return;
	}
	echo '<div class="notice notice-info"><p><b>Mithaiwala theme:</b> <a href="' . esc_url( admin_url( 'themes.php?page=mithaiwala-setup' ) ) . '">run the one-click setup</a> to add the products, photos, delivery charges and shop settings.</p></div>';
} );

function mw_seed() {
	static $seed = null;
	if ( null === $seed ) {
		$seed = json_decode( file_get_contents( MW_DIR . '/setup/products.json' ), true );
	}
	return $seed;
}

function mw_setup_page() {
	if ( isset( $_POST['mw_form_email'] ) && check_admin_referer( 'mw_setup_email' ) ) {
		update_option( 'mw_form_email', sanitize_email( wp_unslash( $_POST['mw_form_email'] ) ) );
		echo '<div class="notice notice-success"><p>Saved.</p></div>';
	}
	$seed = mw_seed();
	$done = get_option( 'mw_setup_done' );
	?>
	<div class="wrap">
		<h1>Mithaiwala setup</h1>
		<p>This sets up the shop to match the Mithaiwala design. It is safe to run again: products, coupons and pages that already exist are not changed.</p>
		<ol>
			<li>Shop settings: New Zealand dollars, selling and delivering in New Zealand only, guest checkout, account sign-up, no tax.</li>
			<li>Delivery: a New Zealand zone with a $10 delivery charge, free on orders above $80.</li>
			<li>Coupons <code>MITHAI10</code> (10% off) and <code>FESTIVE20</code> ($20 off orders above $150), and bank transfer as a payment method.</li>
			<li><?php echo count( $seed['categories'] ); ?> categories and <?php echo count( $seed['products'] ); ?> products, with their photos added to the Media Library.</li>
		</ol>
		<p><button class="button button-primary button-hero" id="mw-run"><?php echo $done ? 'Run setup again' : 'Run setup'; ?></button></p>
		<div id="mw-log" style="max-width:760px;background:#fff;border:1px solid #c3c4c7;padding:12px 16px;display:none;max-height:340px;overflow:auto;font-family:monospace;font-size:12px"></div>
		<?php if ( $done ) : ?><p>Last run: <?php echo esc_html( $done ); ?>.</p><?php endif; ?>

		<h2 style="margin-top:32px">Website forms</h2>
		<p>Catering enquiries, contact messages and newsletter sign-ups are emailed to this address. Copies are also kept below.</p>
		<form method="post"><?php wp_nonce_field( 'mw_setup_email' ); ?>
			<input type="email" name="mw_form_email" class="regular-text" value="<?php echo esc_attr( mw_form_email() ); ?>"> <button class="button">Save</button>
		</form>
		<?php $log = get_option( 'mw_form_log', array() ); if ( $log ) : ?>
			<h3>Latest form messages</h3>
			<table class="widefat striped" style="max-width:960px"><tbody>
			<?php foreach ( array_slice( $log, 0, 20 ) as $row ) : ?>
				<tr><td style="width:150px"><?php echo esc_html( $row['time'] ); ?><br><b><?php echo esc_html( $row['form'] ); ?></b><?php echo $row['sent'] ? '' : '<br><span style="color:#b32d2e">email not sent</span>'; ?></td><td><pre style="white-space:pre-wrap;margin:0"><?php echo esc_html( $row['body'] ); ?></pre></td></tr>
			<?php endforeach; ?>
			</tbody></table>
		<?php endif; ?>

		<h2 style="margin-top:32px">Still to do by hand</h2>
		<ul style="list-style:disc;padding-left:20px">
			<li>Card payments: install a payment plugin such as <b>WooCommerce Stripe</b> or <b>Windcave</b> (WooCommerce &gt; Settings &gt; Payments) and connect the client's account.</li>
			<li>Check the bank account details for bank transfer (WooCommerce &gt; Settings &gt; Payments &gt; Direct bank transfer).</li>
			<li>Set the store address and the "from" email (WooCommerce &gt; Settings &gt; General and Emails).</li>
		</ul>
	</div>
	<script>
	(function () {
		const btn = document.getElementById('mw-run'), log = document.getElementById('mw-log');
		const say = t => { log.style.display = 'block'; log.insertAdjacentHTML('beforeend', '<div>' + t + '</div>'); log.scrollTop = log.scrollHeight; };
		const call = (step, offset) => fetch(ajaxurl, { method: 'POST', credentials: 'same-origin', body: new URLSearchParams({ action: 'mw_setup', step, offset: offset || 0, _wpnonce: '<?php echo esc_js( wp_create_nonce( 'mw_setup' ) ); ?>' }) })
			.then(r => r.json()).then(j => { if (!j.success) throw new Error(j.data && j.data.message || 'Setup step failed'); return j.data; });
		btn.addEventListener('click', async e => {
			e.preventDefault(); btn.disabled = true; log.innerHTML = '';
			try {
				for (const step of ['settings', 'categories']) { const d = await call(step); say(d.message); }
				let offset = 0;
				while (true) { const d = await call('products', offset); say(d.message); if (d.next === null) break; offset = d.next; }
				const d = await call('finish'); say('<b>' + d.message + '</b>');
				say('<a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank">View the site</a>');
			} catch (err) { say('<b style="color:#b32d2e">' + err.message + '. Click the button to carry on from where it stopped.</b>'); }
			btn.disabled = false;
		});
	})();
	</script>
	<?php
}

add_action( 'wp_ajax_mw_setup', function () {
	if ( ! current_user_can( 'manage_woocommerce' ) || ! check_ajax_referer( 'mw_setup', '_wpnonce', false ) ) {
		wp_send_json_error( array( 'message' => 'Not allowed' ), 403 );
	}
	@set_time_limit( 120 );
	wp_raise_memory_limit( 'admin' );
	$step = sanitize_key( isset( $_POST['step'] ) ? $_POST['step'] : '' );
	try {
		switch ( $step ) {
			case 'settings':
				wp_send_json_success( array( 'message' => mw_setup_settings() ) );
			case 'categories':
				wp_send_json_success( array( 'message' => mw_setup_categories() ) );
			case 'products':
				wp_send_json_success( mw_setup_products( absint( isset( $_POST['offset'] ) ? $_POST['offset'] : 0 ) ) );
			case 'finish':
				mw_rewrite_rules();
				flush_rewrite_rules();
				mw_flush_data();
				delete_transient( 'mw_ship_rules' );
				update_option( 'mw_setup_done', current_time( 'mysql' ) );
				wp_send_json_success( array( 'message' => 'All done. The shop is ready.' ) );
		}
	} catch ( Throwable $e ) {
		wp_send_json_error( array( 'message' => $e->getMessage() ) );
	}
	wp_send_json_error( array( 'message' => 'Unknown step' ) );
} );

function mw_setup_settings() {
	$opts = array(
		'woocommerce_currency'                                 => 'NZD',
		'woocommerce_currency_pos'                             => 'left',
		'woocommerce_price_num_decimals'                       => '2',
		'woocommerce_default_country'                          => 'NZ',
		'woocommerce_allowed_countries'                        => 'specific',
		'woocommerce_specific_allowed_countries'               => array( 'NZ' ),
		'woocommerce_ship_to_countries'                        => '',
		'woocommerce_calc_taxes'                               => 'no',
		'woocommerce_weight_unit'                              => 'kg',
		'woocommerce_enable_guest_checkout'                    => 'yes',
		'woocommerce_enable_checkout_login_reminder'           => 'yes',
		'woocommerce_enable_signup_and_login_from_checkout'    => 'yes',
		'woocommerce_enable_myaccount_registration'            => 'yes',
		'woocommerce_registration_generate_username'           => 'yes',
		'woocommerce_registration_generate_password'           => 'no',
		'woocommerce_enable_coupons'                           => 'yes',
		'woocommerce_ship_to_destination'                      => 'billing',
		'woocommerce_coming_soon'                              => 'no',
	);
	foreach ( $opts as $k => $v ) {
		update_option( $k, $v );
	}
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}

	// Classic checkout, cart and My account pages, so the theme's checkout fields and styles apply.
	WC_Install::create_pages();
	$classic = array( 'checkout' => '[woocommerce_checkout]', 'cart' => '[woocommerce_cart]', 'myaccount' => '[woocommerce_my_account]' );
	foreach ( $classic as $page => $code ) {
		$id = wc_get_page_id( $page );
		if ( $id > 0 && false === strpos( get_post_field( 'post_content', $id ), '[woocommerce_' ) ) {
			wp_update_post( array( 'ID' => $id, 'post_content' => $code ) );
		}
	}

	// Delivery zone.
	$zone_msg = 'Delivery zone already set up';
	$has_zone = false;
	foreach ( WC_Shipping_Zones::get_zones() as $z ) {
		if ( 'New Zealand' === $z['zone_name'] ) {
			$has_zone = true;
		}
	}
	if ( ! $has_zone ) {
		$zone = new WC_Shipping_Zone();
		$zone->set_zone_name( 'New Zealand' );
		$zone->set_zone_order( 0 );
		$zone->add_location( 'NZ', 'country' );
		$zone->save();
		$flat = $zone->add_shipping_method( 'flat_rate' );
		update_option( "woocommerce_flat_rate_{$flat}_settings", array( 'title' => 'Delivery', 'tax_status' => 'none', 'cost' => '10' ) );
		$free = $zone->add_shipping_method( 'free_shipping' );
		update_option( "woocommerce_free_shipping_{$free}_settings", array( 'title' => 'Free delivery', 'requires' => 'min_amount', 'min_amount' => '80', 'ignore_discounts' => 'yes' ) );
		WC_Cache_Helper::get_transient_version( 'shipping', true );
		$zone_msg = 'Delivery zone added: $10, free above $80';
	}

	// Coupons from the design.
	$coupons = array(
		'MITHAI10'  => array( 'percent', 10, 0 ),
		'FESTIVE20' => array( 'fixed_cart', 20, 150 ),
	);
	foreach ( $coupons as $code => $c ) {
		if ( wc_get_coupon_id_by_code( $code ) ) {
			continue;
		}
		$coupon = new WC_Coupon();
		$coupon->set_code( $code );
		$coupon->set_discount_type( $c[0] );
		$coupon->set_amount( $c[1] );
		if ( $c[2] ) {
			$coupon->set_minimum_amount( $c[2] );
		}
		$coupon->save();
	}

	// Bank transfer works straight away; card payments need a payment plugin.
	$bacs = get_option( 'woocommerce_bacs_settings', array() );
	if ( empty( $bacs['enabled'] ) || 'yes' !== $bacs['enabled'] ) {
		update_option( 'woocommerce_bacs_settings', array_merge( (array) $bacs, array(
			'enabled'      => 'yes',
			'title'        => 'Bank transfer',
			'description'  => 'We’ll email our bank account details. Your order is made as soon as the payment arrives.',
			'instructions' => 'Please use your order number as the payment reference. We start making your order as soon as the payment arrives.',
		) ) );
	}
	return 'Shop settings saved. ' . $zone_msg . '. Coupons and bank transfer ready.';
}

/** Adds a photo from the theme to the Media Library once, and reuses it after that. */
function mw_import_image( $rel ) {
	if ( ! $rel ) {
		return 0;
	}
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'inherit', 'meta_key' => '_mw_source', 'meta_value' => $rel, 'fields' => 'ids', 'numberposts' => 1 ) );
	if ( $found ) {
		return (int) $found[0];
	}
	$src = MW_DIR . '/' . $rel;
	if ( ! file_exists( $src ) || preg_match( '/\.svg$/i', $rel ) ) {
		return 0;
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$tmp = wp_tempnam( basename( $rel ) );
	copy( $src, $tmp );
	$id = media_handle_sideload( array( 'name' => 'mithaiwala-' . basename( $rel ), 'tmp_name' => $tmp ), 0 );
	if ( is_wp_error( $id ) ) {
		@unlink( $tmp );
		throw new Exception( 'Photo ' . basename( $rel ) . ': ' . $id->get_error_message() );
	}
	update_post_meta( $id, '_mw_source', $rel );
	return (int) $id;
}

function mw_setup_categories() {
	$added = 0;
	foreach ( mw_seed()['categories'] as $c ) {
		$term = get_term_by( 'slug', $c['slug'], 'product_cat' );
		if ( ! $term ) {
			$r = wp_insert_term( $c['name'], 'product_cat', array( 'slug' => $c['slug'], 'description' => $c['blurb'] ) );
			if ( is_wp_error( $r ) ) {
				throw new Exception( 'Category ' . $c['name'] . ': ' . $r->get_error_message() );
			}
			$term_id = $r['term_id'];
			update_term_meta( $term_id, 'order', $c['order'] );
			$img = mw_import_image( $c['image'] );
			if ( $img ) {
				update_term_meta( $term_id, 'thumbnail_id', $img );
			}
			$added++;
		}
	}
	return $added ? "$added categories added" : 'Categories already set up';
}

function mw_setup_products( $offset ) {
	$all   = mw_seed()['products'];
	$batch = array_slice( $all, $offset, 4 );
	$names = array();
	foreach ( $batch as $s ) {
		$names[] = mw_setup_product( $s );
	}
	$next = $offset + count( $batch );
	return array(
		'message' => sprintf( '%d / %d  %s', $next, count( $all ), implode( ', ', $names ) ),
		'next'    => $next < count( $all ) ? $next : null,
	);
}

function mw_setup_product( $s ) {
	if ( get_page_by_path( $s['slug'], OBJECT, 'product' ) ) {
		return $s['name'] . ' (already there)';
	}
	$term = get_term_by( 'slug', $s['cat'], 'product_cat' );
	$p    = $s['options'] ? new WC_Product_Variable() : new WC_Product_Simple();
	$p->set_name( $s['name'] );
	$p->set_slug( $s['slug'] );
	$p->set_status( 'publish' );
	$p->set_menu_order( $s['order'] );
	$p->set_short_description( $s['short'] );
	$p->set_description( $s['description'] );
	$p->set_featured( $s['featured'] );
	$p->set_sku( 'MW-' . strtoupper( $s['slug'] ) );
	if ( $term ) {
		$p->set_category_ids( array( $term->term_id ) );
	}
	$p->update_meta_data( '_mw_badge', $s['badge'] );
	$p->update_meta_data( '_mw_shelf_life', $s['shelfLife'] );
	$p->update_meta_data( '_mw_store_only', $s['storeOnly'] ? 'yes' : 'no' );
	$p->set_image_id( mw_import_image( $s['image'] ) );
	$p->set_gallery_image_ids( array_filter( array_map( 'mw_import_image', $s['gallery'] ) ) );
	if ( ! $s['options'] ) {
		$p->set_regular_price( (string) $s['price'] );
		$p->save();
		return $s['name'];
	}
	$labels = wp_list_pluck( $s['options']['values'], 'label' );
	$attr   = new WC_Product_Attribute();
	$attr->set_name( $s['options']['label'] );
	$attr->set_options( $labels );
	$attr->set_visible( true );
	$attr->set_variation( true );
	$p->set_attributes( array( $attr ) );
	$key = sanitize_title( $s['options']['label'] );
	$p->set_default_attributes( array( $key => isset( $labels[1] ) ? $labels[1] : $labels[0] ) );
	$id = $p->save();
	foreach ( $s['options']['values'] as $i => $v ) {
		$var = new WC_Product_Variation();
		$var->set_parent_id( $id );
		$var->set_attributes( array( $key => $v['label'] ) );
		$var->set_regular_price( (string) $v['price'] );
		$var->set_menu_order( $i );
		$var->set_status( 'publish' );
		$var->save();
	}
	WC_Product_Variable::sync( $id );
	return $s['name'];
}
