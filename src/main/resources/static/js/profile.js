async function loadProfile() {
    try {
        const response = await fetch("/api/profile");

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage || "Kunne ikke hente profilen.");
        }

        const profile = await response.json();

        // Personal information
        document.getElementById("profileName").textContent = profile.name;
        document.getElementById("profileEmail").textContent = profile.email;
        document.getElementById("profilePhone").textContent = profile.phone;
        document.getElementById("profileAge").textContent = profile.age;
        document.getElementById("profileAddress").textContent = profile.address;

        // Membership information
        if (profile.member) {
            document.getElementById("membershipStatus").textContent = "Aktivt medlem";

            document.getElementById("membershipNumber").textContent =
                profile.membershipNumber;

            document.getElementById("membershipNumberContainer").hidden = false;
        } else {
            document.getElementById("membershipStatus").textContent =
                "Intet aktivt medlemskab";
        }

    } catch (error) {
        console.error("Profile error:", error);

        document.getElementById("profileName").textContent =
            error.message;
    }
}

async function loadAppointments() {
    const appointmentsBox = document.getElementById("appointments");

    try {
        const response = await fetch("/api/getAppointmentsById");

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage || "Kunne ikke hente aftaler.");
        }

        const appointments = await response.json();

        appointmentsBox.innerHTML = "";

        if (appointments.length === 0) return;

        const header = document.createElement("h2");
        header.textContent = "Dine aftaler";
        appointmentsBox.appendChild(header);

        appointments.forEach(appointment => {
            const card = document.createElement("div");
            card.classList.add("appointment");

            const catName = document.createElement("h3");
            catName.textContent = "Katten du skal møde er " + appointment.catName;

            const location = document.createElement("p");
            location.textContent = "Mødet er ved vores afdeling i " + appointment.Location;

            const appointmentTime = document.createElement("p");
            appointmentTime.textContent = "Mødetidspunktet er " +
                new Date(appointment.appointmentTime).toLocaleString("da-DK", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit"
                });

            card.appendChild(catName);
            card.appendChild(location);
            card.appendChild(appointmentTime);

            appointmentsBox.appendChild(card);
        });

    } catch (error) {
        console.error("Appointments error:", error);
        appointmentsBox.textContent = error.message;
    }
}

document.addEventListener("DOMContentLoaded", loadProfile);


async function setupLogout() {
    const form = document.getElementById("logoutForm");
    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;

    try {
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
        button.disabled = false;

    } catch (error) {
        console.error("Logout setup failed:", error);
    }
}

document.addEventListener("DOMContentLoaded", setupLogout);

