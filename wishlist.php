<?php if (session_status() === PHP_SESSION_NONE) { session_start(); } include 'nav.php'; ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Wishlist - ReStore</title>
  <meta name="description" content="View and manage your favorite items on ReStore.">
  <link rel="stylesheet" href="css/normalize.css" />
  <link rel="stylesheet" href="css/nav.css" />
  <link rel="stylesheet" href="css/footer.css" />
  <link rel="stylesheet" href="css/index.css" />
  <link rel="stylesheet" href="css/wishlist.css" />
  <link rel="stylesheet" href="css/market.css">
  <link
    rel="stylesheet"
    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
  />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@300;400;600;700;800&display=swap" rel="stylesheet">
</head>
<body>
  <main>
    <div class="container">
      <div class="marketplace-header" style="margin-top: 30px;">
        <div class="content">
          <h1>Wishlist</h1>
          <p>Your Dream Become True.</p>
        </div>
        <img
          src="imgs/wishlist/Online wishes list-bro.svg"
          alt="market"
        />
      </div>
      <!-- Wishlist Container -->
      <section class="wishlist-main-section">
        <div class="container" id="wishlist-main-container">
          <!-- JS will inject wishlist items here -->
        </div>
      </section>
    </div>
  </main>
  <?php include 'footer.html'; ?>
  <script src="js/wishlist.js"></script>
  <script src="js/nav.js"></script>
</body>
</html>
