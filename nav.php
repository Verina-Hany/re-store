<!doctype html>
<html lang="en"></html>
<header>
  <div class="container">
    <nav>
      <a href="index.php" class="logo">
        <span>ReSt</span><img src="imgs/nav/logo.gif" alt="logo" /><span>re</span>
      </a>

      <ul>
        <li><a href="index.php">Home</a></li>
        <li><a href="market.php">Marketplace</a></li>
        <li><a href="repair.php">Repair Services</a></li>
        <li><a href="auctions.php">Auctions</a></li> 
        <li><a href="waste.php">E-waste</a></li>
      </ul>

      <div class="h-icns">
        
        <?php if (isset($_SESSION['role']) && strtolower($_SESSION['role']) === 'admin'): ?>
          <a href="dashboard.php" class="dashboardlink"> Dashboard </a>
        <?php endif; ?>

        <?php if (!isset($_SESSION['user_id'])): ?>
          <a href="login.html" class="loginlink"> Login </a>
        <?php else: ?>
          <a href="profile.php" class="navlink profilelink">Profile</a>
          <a href="logout.php" class="loginlink"> Logout </a>
        <?php endif; ?>

        <a href="wishlist.php" class="wishlistlink" title="View Wishlist">
          <i class="fa-solid fa-heart"></i>
        </a>

        <a href="cart.php" class="cartlink">
          <img src="imgs/nav/shopping-cart.png" alt="cart" />
        </a>

        <span><img src="imgs/nav/eco2.gif" alt="eco" />Eco-Friendly</span>
      </div>
    </nav>
  </div>
</header>
