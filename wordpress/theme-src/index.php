<?php
/* Fallback for anything that isn't one of the site's pages or a WordPress page (posts, search, not found). */
defined( 'ABSPATH' ) || exit;
get_header(); ?>
  <main>
    <header class="page-hero">
      <div class="wrap">
        <nav class="woocommerce-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a></nav>
        <h1><?php echo is_404() ? 'Page not found' : esc_html( wp_get_document_title() ); ?></h1>
      </div>
    </header>
    <section class="section" style="padding-top:60px">
      <div class="wrap mw-content">
        <?php if ( is_404() || ! have_posts() ) : ?>
          <div class="empty-state"><h2>We couldn’t find that page</h2><p>It may have moved. Try our sweets instead.</p><a href="shop.html" class="btn">Shop sweets</a></div>
        <?php else : while ( have_posts() ) : the_post(); ?>
          <article <?php post_class(); ?>><h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2><?php the_excerpt(); ?></article>
        <?php endwhile; endif; ?>
      </div>
    </section>
  </main>
<?php get_footer();
