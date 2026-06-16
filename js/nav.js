// js/nav.js

document.addEventListener("DOMContentLoaded", () => {
  // Get current page filename from URL
  const currentPath = window.location.pathname.split("/").pop() || "index.php";
  const currentFile = currentPath.split("?")[0]; // Remove query params
  
  // Select all navigation links in the navbar
  const navLinks = document.querySelectorAll("nav ul li a");
  
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const hrefFile = href.split("?")[0]; // Remove query params
    
    // Remove active class from all
    link.classList.remove("active");
    
    // Add active class to current page
    // Handle index.php and empty paths (convert old index.html references too)
    if (
      (currentFile === "index.php" && (hrefFile === "index.php" || hrefFile === "index.html" || hrefFile === "" || hrefFile === "./")) ||
      (currentFile === hrefFile) ||
      (currentFile === "" && hrefFile === "index.php") ||
      (currentFile === "index.html" && hrefFile === "index.php")
    ) {
      link.classList.add("active");
    }
    
    // Add click handler to maintain active state
    link.addEventListener("click", function () {
      navLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");
    });
  });
});
