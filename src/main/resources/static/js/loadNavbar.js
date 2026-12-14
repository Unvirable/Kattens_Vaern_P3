
async function loadNavbar() {
    try {
        // Load the shared navbar HTML
        const response = await fetch("/html/navBar.html");

        if (!response.ok) {
            throw new Error("Could not load navbar");
        }

        const navbar = await response.text();

        document.getElementById("navBar").innerHTML = navbar;

        // Check whether the user is logged in
        const authResponse = await fetch("/api/auth/status");

        if (!authResponse.ok) {
            throw new Error("Could not check login status");
        }

        const authStatus = await authResponse.json();

        // Find the Login link
        const accountLink = document.getElementById("accountNavLink");

        if (authStatus.loggedIn) {
            // Admins get the admin panel, everyone else gets "Min kat"
            const linkText = authStatus.admin ? "Admin panel" : "Min kat";
            const accountIcon = accountLink.querySelector("img");
            if (accountIcon) {
                accountIcon.src = authStatus.admin
                    ? "/NiceImages/admin.svg"
                    : "/NiceImages/mycat.svg";
                accountIcon.alt = linkText;
            }
            accountLink.title = linkText;
            accountLink.href = authStatus.admin ? "adminPanel.html" : "myCatPage.html";

            // Show profile icon for logged-in users
            const profileIcon = document.getElementById("profileIcon");

            if (profileIcon) {
                profileIcon.hidden = false;
            }
        }

    } catch (error) {
        console.error("Navbar error:", error);
    }
}
