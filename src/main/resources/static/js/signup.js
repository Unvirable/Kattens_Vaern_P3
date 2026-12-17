
async function setupSignupForm() {
    try {
        const authResponse = await fetch("/api/auth/status");

        if (authResponse.ok) {
            const authStatus = await authResponse.json();

            if (authStatus.loggedIn) {
                window.location.replace("/html/newsPage.html");
                return;
            }
        }

        const form = document.querySelector("#signupForm");

        if (!form) {
            console.error("ERROR: #signupForm was not found!");
            return;
        }

        const submitButton = form.querySelector('button[type="submit"]');

        if (!submitButton) {
            console.error("ERROR: Submit button was not found!");
            return;
        }

        submitButton.disabled = true;

        const response = await fetch("/api/csrf");

        if (!response.ok) {
            throw new Error("Could not retrieve CSRF token");
        }

        const csrf = await response.json();

        const input = document.createElement("input");
        input.type = "hidden";
        input.name = csrf.parameterName;
        input.value = csrf.token;

        form.appendChild(input);

        submitButton.disabled = false;

        form.addEventListener("submit", async function(event) {
            event.preventDefault();

            const password = document.querySelector("#password").value;
            const confirmPassword = document.querySelector("#confirmPassword").value;

            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            submitButton.disabled = true;

            try {
                const response = await fetch("/signup", {
                    method: "POST",
                    body: new FormData(form)
                });

                if (response.ok) {
                    alert("Signup successful! Please log in.");
                    window.location.replace("/html/loginPage.html");
                } else {
                    const message = await response.text();
                    console.error("Signup rejected:", message);
                    alert(message || "Signup failed. Please try again.");
                    submitButton.disabled = false;
                }

            } catch (error) {
                console.error("Signup failed:", error);
                alert("Something went wrong. Please try again.");
                submitButton.disabled = false;
            }
        });

    } catch (error) {
        console.error("Signup initialization failed:", error);
    }
}

document.addEventListener("DOMContentLoaded", setupSignupForm);
