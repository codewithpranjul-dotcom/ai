const inputs = document.querySelectorAll("#register-username, #register-password, #register-email, #register-name");
const registerbtn = document.getElementById("register");
const username = document.getElementById("register-username");
const password = document.getElementById("register-password");
const email = document.getElementById("register-email");
const name = document.getElementById("register-name");
const usererror = document.getElementById("username-error");
const passworderror = document.getElementById("password-error");
const nameerror = document.getElementById("name-error");
const emailerror = document.getElementById("email-error");
const registercard = document.querySelector(".register-card");

inputs.forEach((input, index) => {
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (index === 0 && event.key === "Enter") {
                name.focus();
            }
            else if (index === 1 && event.key === "Enter") {
                email.focus();
            }
            else if (index === 2 && event.key === "Enter") {
                password.focus();
            }
            else {
                registerbtn.click();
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
        if (input === email) {
            emailerror.style.visibility = "hidden";
        }
        if (input === name) {
            nameerror.style.visibility = "hidden";
        }
    })
});

registerbtn.addEventListener("click", async () => {
    const usernamevalue = username.value.trim();
    const passwordvalue = password.value;
    const emailvalue = email.value.trim();
    const namevalue = name.value.trim();
    const namepattern = /^[a-zA-Z ]+$/;
    const usernamepattern = /^[a-zA-Z0-9_]+$/;
    const emailpattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
        usererror.style.visibility = "visible";
        usererror.style.display = "flex";
        usererror.textContent = "Please enter your username";
        registercard.style.height = "124vh";
    }
    else if (!usernamepattern.test(usernamevalue)) {
        shake(username);
        valid = false;
        usererror.style.visibility = "visible";
        usererror.style.display = "flex";
        usererror.textContent = "Enter a valid username";
        registercard.style.height = "124vh";
    }
    else {
        username.classList.remove("error");
    }
    if (!passwordvalue) {
        valid = false;
        shake(password);
        passworderror.style.visibility = "visible";
        passworderror.style.display = "flex";
        passworderror.textContent = "Please enter your password";
        registerbtn.style.marginTop = "20px";
        registercard.style.height = "124vh";
    }
    else {
        password.classList.remove("error");
    }
    if (!emailvalue) {
        valid = false;
        shake(email);
        emailerror.style.visibility = "visible";
        emailerror.style.display = "flex";
        emailerror.textContent = "Please enter your email";
        registercard.style.height = "124vh";
    }
    else if (!emailpattern.test(emailvalue)) {
        shake(email);
        valid = false;
        emailerror.style.visibility = "visible";
        emailerror.style.display = "flex";
        emailerror.textContent = "Enter a valid email";
        registercard.style.height = "124vh";
    }
    else {
        email.classList.remove("error");
    }
    if (!namevalue) {
        valid = false;
        shake(name);
        nameerror.style.visibility = "visible";
        nameerror.style.display = "flex";
        nameerror.textContent = "Please enter your name";
        registercard.style.height = "124vh";
    }
    else if (!namepattern.test(namevalue)) {
        shake(name);
        valid = false;
        nameerror.style.visibility = "visible";
        nameerror.style.display = "flex";
        nameerror.textContent = "Enter a valid name";
        registercard.style.height = "124vh";
    }
    else {
        name.classList.remove("error");
    }

    if (!valid) {
        return;
    }
    
    try {
        const response = await fetch(`${window.API_BASE_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: usernamevalue,
                name: namevalue,
                email: emailvalue,
                password: passwordvalue
            })
        });
        const data = await response.json();
        if (response.ok) {

            username.value = "";
            password.value = "";
            email.value = "";
            name.value = "";
            window.location.href = "/";
            return;
        }
        if (!response.ok) {
            if (data.field === "username") {
                usererror.textContent = data.message;
                shake(username);
                valid = false;
                usererror.style.visibility = "visible";
                usererror.style.display = "flex";
                registercard.style.height = "120vh";
            }
            else if (data.field === "email") {
                shake(email);
                valid = false;
                emailerror.style.visibility = "visible";
                emailerror.style.display = "flex";
                registercard.style.height = "120vh";
                emailerror.textContent = data.message;
            }
            else if (data.field === "password") {
                valid = false;
                shake(password);
                passworderror.style.visibility = "visible";
                passworderror.style.display = "flex";
                registerbtn.style.marginTop = "20px";
                registercard.style.height = "120vh";
                passworderror.textContent = data.message;
            }
            else {
                return;
            }
            return;
        }

    }
    catch (error) {
        console.error("Registration error:", error);
        alert("Registration request failed. Check the console.");
    }
    inputs.forEach((input) => {
        input.classList.remove("error", "valid");
    });
    usererror.textContent = "";
    passworderror.textContent = "";
    emailerror.textContent = "";
    nameerror.textContent = "";
    usererror.style.visibility = "hidden";
    passworderror.style.visibility = "hidden";
    emailerror.style.visibility = "hidden";
    nameerror.style.visibility = "hidden";
    passworderror.style.display = "none";
    usererror.style.display = "none";
    emailerror.style.display = "none";
    nameerror.style.display = "none";
    registerbtn.style.marginTop = "30px";
    registercard.style.height = "108vh";
    username.focus();
})