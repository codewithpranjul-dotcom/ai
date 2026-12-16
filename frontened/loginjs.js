const inputs = document.querySelectorAll("#login-username, #login-password");
const username = document.getElementById("login-username");
const password = document.getElementById("login-password");
const usererror = document.getElementById("user-error");
const passworderror = document.getElementById("password-error");
const loginbtn = document.getElementById("log-in");

inputs.forEach((input, index) => {
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (index === 0 && event.key === "Enter") {
                password.focus();
            }
            else {
                loginbtn.click();
            }
        }
    })
});
inputs.forEach((input) => {
    input.addEventListener("input", () => {
        input.classList.remove("error", "valid");

        if (input === username) {
            usererror.style.visibility = "hidden";
        }

        if (input === password) {
            passworderror.style.visibility = "hidden";
        }
    });
});
loginbtn.addEventListener("click", async () => {
    const usernamevalue = username.value.trim();
    const passwordvalue = password.value;
    const usernamepattern = /^[a-zA-Z0-9_]+$/;
    inputs.forEach((input) => {
        input.classList.remove("error", "valid");
    });

    let valid = true;

    function shake(e) {
        e.classList.remove("error");
        void e.offsetWidth;
        e.classList.add("error");
    }
    if (!usernamevalue) {
        shake(username);
        valid = false;
        const usererror = document.getElementById("user-error");
        usererror.style.visibility = "visible";
        usererror.style.display = "flex";
        usererror.textContent = "Please enter your username";
    }
    else if (!usernamepattern.test(usernamevalue)) {
        shake(username);
        valid = false;
        const usererror = document.getElementById("user-error");
        usererror.style.visibility = "visible";
        usererror.style.display = "flex";
        usererror.textContent = "Enter a valid username";
    }
    else {
        username.classList.add("valid");
    }
    if (!passwordvalue) {
        valid = false;
        shake(password);
        const passworderror = document.getElementById("password-error");
        passworderror.style.visibility = "visible";
        passworderror.style.display = "flex";
        passworderror.textContent = "Please enter your password";
        loginbtn.style.marginTop = "20px";
    }
    else {
        password.classList.add("valid");
    }
    if (!valid) {
        return;
    }

    try {
        const response = await fetch(`${window.API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: usernamevalue,
                password: passwordvalue
            })
        });
        const data = await response.json();

        if (response.ok) {
            const colors = [
                "#2563EB", "#7C3AED", "#0891B2", "#059669",
                "#DB2777", "#EA580C", "#DC2626", "#4F46E5",
                "#0D9488", "#9333EA", "#CA8A04", "#64748B"
            ];

            const bg = Math.floor(Math.random() * colors.length);

            localStorage.setItem("profilebg", colors[bg]);
            console.log("Saved profile color:", localStorage.getItem("profilebg"));
            username.value = "";
            password.value = "";
            window.location.href = "/";
            return;
        }
        if (!response.ok) {
            if (data.field === "username") {
                shake(username);
                valid = false;
                const usererror = document.getElementById("user-error");
                usererror.style.visibility = "visible";
                usererror.style.display = "flex";
                usererror.textContent = data.message;
            }
            else if (data.field === "password") {
                shake(password);
                valid = false;
                const passworderror = document.getElementById("password-error");
                passworderror.style.visibility = "visible";
                passworderror.style.display = "flex";
                passworderror.textContent = data.message;
                loginbtn.style.marginTop = "20px";
            }
            else {
                return;
            }
            return;
        }
    }
    catch (error) {
        console.error("Login error:", error);
        alert("Registration request failed. Check the console.");
    }
    inputs.forEach((input) => {
        input.classList.remove("error", "valid");
    });
    usererror.textContent = "";
    passworderror.textContent = "";
    usererror.style.visibility = "hidden";
    passworderror.style.visibility = "hidden";
    passworderror.style.display = "none";
    usererror.style.display = "none";
    loginbtn.style.marginTop = "30px";
    username.focus();
})
