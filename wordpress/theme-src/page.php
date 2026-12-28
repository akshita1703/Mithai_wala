<?php
/* WordPress pages: WooCommerce checkout, order received, My account, and any page the client adds. */
defined( 'ABSPATH' ) || exit;
get_header();
$crumb = is_checkout() ? '<a href="cart.html">Cart</a><span class="sep">✦</span>' : '';
while ( have_posts() ) :
	the_post();
	$title = get_the_title(); // read once: WooCommerce changes it only the first time (Order received). ?>
  <main>
    <header class="page-hero">
      <div class="wrap">
        <nav class="woocommerce-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="sep">✦</span><?php echo $crumb . esc_html( $title ); ?></nav>
        <h1><?php echo esc_html( $title ); ?></h1>
      </div>
    </header>
    <section class="section" style="padding-top:60px">
      <div class="wrap mw-content<?php echo function_exists( 'is_woocommerce' ) && ( is_checkout() || is_account_page() ) ? ' woocommerce' : ''; ?>">
        <?php the_content(); ?>
      </div>
    </section>
  </main>
<?php endwhile;
get_footer();
