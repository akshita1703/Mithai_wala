<?php defined( 'ABSPATH' ) || exit; $mw = mw_page(); ?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo( 'charset' ); ?>">
<?php if ( ! $mw ) : /* WordPress pages sit one level down (/checkout/), so point the site's relative links at the home folder. */ ?>
  <base href="<?php echo esc_url( trailingslashit( home_url( '/' ) ) ); ?>">
<?php endif; ?>
  <meta name="viewport" content="width=device-width, initial-scale=1">
<?php if ( $mw ) : ?>
  <meta name="description" content="<?php echo esc_attr( html_entity_decode( $mw['desc'] ) ); ?>">
  <?php echo $mw['head']; // JSON-LD from the static page. ?>
<?php endif; ?>
  <meta name="theme-color" content="#5B1520">
  <link rel="icon" type="image/svg+xml" href="<?php echo esc_url( MW_URI . 'assets/images/favicon.svg' ); ?>">
  <link rel="icon" type="image/png" sizes="512x512" href="<?php echo esc_url( MW_URI . 'assets/images/brand/icon-512.png' ); ?>">
  <link rel="apple-touch-icon" href="<?php echo esc_url( MW_URI . 'assets/images/brand/apple-touch-icon.png' ); ?>">
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
  <div id="site-header"></div>
