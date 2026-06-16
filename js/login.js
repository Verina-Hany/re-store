      const loginBtn = document.getElementById("loginBtn");
      const signupBtn = document.getElementById("signupBtn");
      const loginForm = document.getElementById("loginForm");
      const signupForm = document.getElementById("signupForm");
      signupBtn.addEventListener("click", () => {
        signupBtn.classList.add("active");
        loginBtn.classList.remove("active");
        loginForm.style.display = "none";
        signupForm.style.display = "flex";
      });
      loginBtn.addEventListener("click", () => {
        loginBtn.classList.add("active");
        signupBtn.classList.remove("active");
        signupForm.style.display = "none";
        loginForm.style.display = "flex";
      });
      
      const params = new URLSearchParams(window.location.search);
      const error = params.get("error");

      const box = document.getElementById("errorBox");

      if (error === "invalid_credentials") {
    box.style.display = "block";
    box.innerText = "Invalid email or password";
   }

if (error === "empty_fields") {
    box.style.display = "block";
    box.innerText = "Please fill in all fields";
}
