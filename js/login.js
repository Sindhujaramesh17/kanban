const togglePassword = document.getElementById("togglePassword");
const password = document.getElementById("password");

togglePassword.addEventListener("click", () => {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.classList.replace(
            "bi-eye-slash",
            "bi-eye"
        );
    } else {
        password.type = "password";
        togglePassword.classList.replace(
            "bi-eye",
            "bi-eye-slash"
        );
    }
});
// AUTO LOGIN IF SESSION EXISTS
const existingSession =
    JSON.parse(localStorage.getItem("smartKanbanUser")) ||
    JSON.parse(sessionStorage.getItem("smartKanbanUser"));

if (existingSession) {
    window.location.href = "dashboard.html";
}


const loginForm = document.getElementById("loginForm");
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const remember = document.getElementById("remember").checked;

    // Get signup user data

    const savedUser = JSON.parse(
        localStorage.getItem("smartKanbanAccount")
    );

    // Check user exists

    if(savedUser == null){
        alert("No account found. Please Sign Up first!");
        return;
    }

    // Validate email and password

    if(
        email === savedUser.email &&
        password === savedUser.password
    ){
        const loginData = {
            email: email,
            password: password
        };
        if(remember){
            localStorage.setItem(
                "smartKanbanUser",
                JSON.stringify(loginData)
            );
        }
        else{
            sessionStorage.setItem(
                "smartKanbanUser",
                JSON.stringify(loginData)
            );
        }
        alert("Login successful!");
        window.location.href="dashboard.html";
    }
    else{
        alert("Invalid Email or Password");
    }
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