async function loadProfile() {
    try {
        const response = await fetch("/api/profile");

        if (!response.ok) {
            throw new Error("Could not load profile");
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
            "Kunne ikke indlæse profil";
    }
}

async function loadAppointments(){

    const response = await fetch("/api/getAppointmentsById");
    if(!response.ok){
        throw new Error("Failed to fetch appointments for the user")
    }
    const appointments = await response.json();

    console.log(appointments)
    if(appointments.length === 0 ) return;

    const appointmentsBox = document.getElementById("appointments");
    const header = document.createElement("h2");
    header.textContent = "Aftaler: "
    appointmentsBox.appendChild(header);

    appointments.forEach(appointment =>{
        const card = document.createElement("div")
        card.classList.add("appointment")

        const catName = document.createElement("h3")
        catName.textContent = "Katten du skal møde er " + appointment.catName;

        const location = document.createElement("p")
        location.textContent = "Mødet er ved vores afdeling i " + appointment.Location;

        const appointmentTime = document.createElement("p")
        appointmentTime.textContent ="Mødetidspuntket er " + new Date(appointment.appointmentTime).toLocaleString("da-DK",{
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit"
        });

        card.appendChild(catName)
        card.appendChild(location)
        card.appendChild(appointmentTime)
        appointmentsBox.appendChild(card)
    })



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

