<?php
/**
 * The site's enquiry, contact and newsletter forms: each one is emailed to the shop.
 * The address is under Appearance > Mithaiwala setup (default: the site's admin email).
 */
defined( 'ABSPATH' ) || exit;

function mw_form_email() {
	$to = get_option( 'mw_form_email' );
	return is_email( $to ) ? $to : get_option( 'admin_email' );
}

add_action( 'wp_ajax_mw_form', 'mw_handle_form' );
add_action( 'wp_ajax_nopriv_mw_form', 'mw_handle_form' );
function mw_handle_form() {
	if ( ! check_ajax_referer( 'mw_form', '_mw', false ) ) {
		wp_send_json_error( array( 'message' => 'Please reload the page and try again.' ), 403 );
	}
	if ( ! empty( $_POST['mw_hp'] ) ) { // honeypot
		wp_send_json_success();
	}
	$fields = isset( $_POST['fields'] ) && is_array( $_POST['fields'] ) ? wp_unslash( $_POST['fields'] ) : array();
	$lines  = array();
	$reply  = '';
	foreach ( array_slice( $fields, 0, 30, true ) as $label => $value ) {
		$label = sanitize_text_field( $label );
		$value = sanitize_textarea_field( is_array( $value ) ? implode( ', ', $value ) : $value );
		if ( '' === $value ) {
			continue;
		}
		if ( ! $reply && is_email( $value ) ) {
			$reply = $value;
		}
		$lines[] = $label . ': ' . $value;
	}
	if ( ! $lines ) {
		wp_send_json_error( array( 'message' => 'The form was empty.' ), 400 );
	}
	$form = sanitize_text_field( wp_unslash( isset( $_POST['form'] ) ? $_POST['form'] : 'Website form' ) );
	$page = esc_url_raw( wp_unslash( isset( $_POST['page'] ) ? $_POST['page'] : '' ) );
	$body = implode( "\n", $lines ) . "\n\nSent from: " . $page;
	$headers = $reply ? array( 'Reply-To: ' . $reply ) : array();
	$sent = wp_mail( mw_form_email(), 'Mithaiwala website: ' . $form, $body, $headers );
	// Keep a copy in the database too, in case email isn't set up on the server yet.
	$log   = get_option( 'mw_form_log', array() );
	array_unshift( $log, array( 'time' => current_time( 'mysql' ), 'form' => $form, 'body' => $body, 'sent' => (bool) $sent ) );
	update_option( 'mw_form_log', array_slice( $log, 0, 100 ), false );
	wp_send_json_success();
}
