
async function loadMyCats() {
    const container = document.getElementById("myCatsContainer");
    const noCatsMessage = document.getElementById("noCatsMessage");

    try {
        const response = await fetch("/api/mycats");

        // Redirect visitors who are not logged in
        if (response.redirected && response.url.includes("/login")) {
            window.location.replace("/html/loginPage.html");
            return;
        }

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage || "Kunne ikke hente dine katte.");
        }

        const cats = await response.json();

        // Remove the loading message
        container.innerHTML = "";

        // User has no adopted cats
        if (cats.length === 0) {
            noCatsMessage.hidden = false;
            return;
        }

        // Create an HTML section for each adopted cat
        cats.forEach(async (cat) => {
            const catSection = document.createElement("section");
            catSection.classList.add("card", "myCat");

            const heading = document.createElement("h2");
            heading.textContent = cat.name;

            const birthday = document.createElement("p");
            birthday.textContent = "Fødselsdato: " + cat.birthday;
            birthday.classList.add("catFact");

            const location = document.createElement("p");
            location.textContent = "Internat: " + cat.locatedInLabel;
            location.classList.add("catFact");

            const description = document.createElement("p");
            description.textContent = cat.description;
            description.classList.add("catDescription");

            catSection.appendChild(heading);
            catSection.appendChild(birthday);
            catSection.appendChild(location);
            catSection.appendChild(description);

            const medicalHeading = document.createElement("h3");
            medicalHeading.textContent = "Sundhedsjournal";
            catSection.appendChild(medicalHeading);

            const medicalContainer = document.createElement("div");
            medicalContainer.classList.add("medicalRecords");
            medicalContainer.textContent = "Indlæser sundhedsoplysninger...";
            catSection.appendChild(medicalContainer);

            try {
                const medicalResponse = await fetch(
                    `/api/mycats/${cat.id}/medical-records`
                );

                if (medicalResponse.redirected &&
                    medicalResponse.url.includes("/login")) {
                    window.location.replace("/html/loginPage.html");
                    return;
                }

                if (!medicalResponse.ok) {
                    const errorMessage = await medicalResponse.text();
                    throw new Error(errorMessage || "Kunne ikke hente sundhedsoplysninger.");
                }

                const records = await medicalResponse.json();

                medicalContainer.textContent = "";

                if (records.length === 0) {
                    medicalContainer.textContent =
                        "Ingen sundhedsoplysninger registreret.";
                } else {
                    records.forEach(record => {
                        const recordSection = document.createElement("div");
                        recordSection.classList.add("medicalRecord");

                        const type = document.createElement("p");
                        type.textContent = record.recordType;
                        type.classList.add("recordType");

                        const description = document.createElement("p");
                        description.textContent = record.description;

                        const nextDate = document.createElement("p");
                        nextDate.textContent =
                            "Næste dato: " + record.nextDueDate;
                        nextDate.classList.add("recordDate");

                        recordSection.appendChild(type);
                        recordSection.appendChild(description);
                        recordSection.appendChild(nextDate);

                        medicalContainer.appendChild(recordSection);
                    });
                }

            } catch (error) {
                console.error("Medical records error:", error);
                medicalContainer.textContent = error.message;
            }

            container.appendChild(catSection);
        });

    } catch (error) {
        console.error("My Cat error:", error);
        container.textContent = error.message;
    }
}

document.addEventListener("DOMContentLoaded", loadMyCats);
