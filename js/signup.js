const togglePassword =document.getElementById("togglePassword");
const password =document.getElementById("password");
togglePassword.addEventListener("click", () => {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.classList.replace(
            "bi-eye-slash",
            "bi-eye"
        );
    }
    else {
        password.type = "password";
        togglePassword.classList.replace(
            "bi-eye",
            "bi-eye-slash"
        );
    }
});
const signupForm =document.getElementById("signupForm");
signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = {
        username:document.getElementById("username").value,
        email:document.getElementById("email").value,
        password:document.getElementById("password").value
    };
    const confirmPassword =document.getElementById("confirmPassword").value;
    if (user.password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }
    localStorage.setItem("smartKanbanAccount",JSON.stringify(user));
    alert("Account created successfully!");
    window.location.href = "login.html";
});
const themeToggle = document.getElementById("themeToggle");
const icon = themeToggle.querySelector("i");
// Load saved theme
if(localStorage.getItem("theme") === "dark"){
    document.body.classList.add("dark");
    icon.classList.replace(
        "bi-moon-fill",
        "bi-sun-fill"
    );
}
// Toggle theme
themeToggle.addEventListener("click",()=>{
    document.body.classList.toggle("dark");
    if(document.body.classList.contains("dark")){
        localStorage.setItem("theme","dark");
        icon.classList.replace(
            "bi-moon-fill",
            "bi-sun-fill"
        );
    }
    else{
        localStorage.setItem("theme","light");
        icon.classList.replace(
            "bi-sun-fill",
            "bi-moon-fill"
        );
    }
});