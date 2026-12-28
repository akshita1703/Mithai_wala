<?php defined( 'ABSPATH' ) || exit; $mw = mw_page(); ?>
  <div id="site-footer"></div>
<?php wp_footer(); ?>
<?php if ( $mw && $mw['inline'] ) { echo $mw['inline']; } // Page script from the static page, after the site scripts. ?>
</body>
</html>
