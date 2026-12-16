import type { ScriptMessages } from "../script-messages.ts";

export const de: ScriptMessages = {
    validation: {
        nameRequired: "Geben Sie Ihren Namen ein.",
        nameInvalid: "Geben Sie Ihren Namen mit mindestens 2 Buchstaben ein.",
        emailRequired: "Geben Sie Ihre E-Mail-Adresse ein.",
        emailInvalid: "Geben Sie eine gültige E-Mail-Adresse ein, z. B. name@example.com.",
        phoneRequired: "Geben Sie die Telefonnummer mit Vorwahl ein.",
        phoneCountry:
            "Verwenden Sie die Landesvorwahl +55 oder geben Sie nur Vorwahl und Nummer ein.",
        phoneInvalid:
            "Geben Sie eine gültige Telefonnummer ein, z. B. (99) 99999-9999 oder +55 (99) 99999-9999.",
        notesTooLong: "Anmerkungen dürfen höchstens {max} Zeichen lang sein.",
        subjectInvalid: "Wählen Sie einen Betreff aus.",
        messageRequired: "Schreiben Sie Ihre Nachricht.",
        messageTooShort: "Schreiben Sie mindestens {min} Zeichen.",
        messageTooLong: "Die Nachricht darf höchstens {max} Zeichen lang sein.",
    },
    dialog: {
        newTabHint: "(öffnet in einem neuen Tab)",
        close: "Schließen",
        officialContact: "Zur offiziellen Kontaktseite",
        officialNotice:
            "Diese Website ist ein akademisches Projekt, und es wird nichts an das Unternehmen gesendet. Um NB Termometria direkt zu erreichen, rufen Sie den {label} unter {number} an oder besuchen Sie die Kontaktseite der offiziellen Website.",
        salesLabel: "Vertrieb",
    },
    demo: {
        label: "Demo:",
        title: "Demoseite",
    },
    contact: {
        validatedTitle: "Nachricht geprüft",
        validatedSummary:
            "Die Formularfelder wurden geprüft, die Nachricht wurde jedoch nicht gesendet.",
    },
    contactProfile: {
        filled: "Wir haben Name, E-Mail und Telefonnummer mit den Daten ausgefüllt, die Sie in diesem Browser gespeichert haben.",
        cleared: "Die gespeicherten Daten wurden aus diesem Browser gelöscht.",
    },
    quote: {
        formatLocale: "de-DE",
        steps: {
            pedido: "Die Anfrage",
            unidade: "Die Anlage",
            contato: "Ihre Daten",
            revisao: "Überprüfung",
        },
        options: {
            requestTypes: {
                "instalacao-nova": {
                    label: "Neuinstallation",
                    hint: "Silo oder Getreidelager ohne Temperaturmessung",
                },
                reposicao: {
                    label: "Austausch von Kabeln oder Sensoren",
                    hint: "Bestehendes System, für das Ersatzteile benötigt werden",
                },
                manutencao: {
                    label: "Wartung oder Inspektion",
                    hint: "System mit Defekt oder Verschleiß",
                },
                outro: { label: "Sonstiges" },
            },
            unitTypes: {
                "silo-metalico": { label: "Metallsilo" },
                "silo-concreto": { label: "Betonsilo" },
                "armazem-graneleiro": { label: "Getreidelager" },
                outro: { label: "Sonstiges" },
            },
            capacityUnits: {
                t: { label: "Tonnen (t)" },
                m3: { label: "Kubikmeter (m³)" },
            },
            contactMethods: {
                telefone: { label: "Telefon" },
                email: { label: "E-Mail" },
            },
        },
        validation: {
            requestType: "Wählen Sie die Art der Anfrage.",
            requestTypeOther: "Beschreiben Sie, was Sie benötigen.",
            productSlugs: "Wählen Sie nur Produkte aus der Liste.",
            unitType: "Wählen Sie die Art der Lageranlage.",
            unitTypeOther: "Beschreiben Sie die Art der Anlage.",
            unitCountRequired: "Geben Sie die Anzahl der Anlagen an.",
            unitCountInteger: "Verwenden Sie nur ganze Zahlen.",
            unitCountRange: "Geben Sie einen Wert von 1 bis {max} an.",
            capacityFormat:
                "Verwenden Sie Zahlen, mit Komma oder Punkt als Dezimaltrennzeichen. Beispiel: 1500,5.",
            capacityRange: "Geben Sie einen Wert an, der größer als null und höchstens {max} ist.",
            capacityUnit: "Wählen Sie die Einheit der Kapazität.",
            cityRequired: "Geben Sie die Stadt an.",
            cityInvalid: "Ungültige Stadt.",
            state: "Wählen Sie den Bundesstaat.",
            contactMethod: "Wählen Sie, wie Sie kontaktiert werden möchten.",
            tooLong: "Verwenden Sie höchstens {max} Zeichen.",
        },
        summary: {
            requestType: "Art der Anfrage",
            products: "Produkte",
            noneSelected: "Keine ausgewählt",
            unitType: "Art der Anlage",
            quantity: "Anzahl",
            capacity: "Kapazität",
            location: "Standort",
            notInformed: "Nicht angegeben",
            name: "Name",
            company: "Unternehmen",
            phone: "Telefon",
            email: "E-Mail",
            preferredContact: "Bevorzugter Kontakt",
            notes: "Anmerkungen",
        },
        form: {
            back: "Zurück",
            next: "Weiter",
            backToReview: "Zurück zur Überprüfung",
            submit: "Angebot erstellen",
            edit: "Bearbeiten",
            editAria: "{title} bearbeiten",
            fixOne: "Korrigieren Sie 1 Feld, um fortzufahren.",
            fixMany: "Korrigieren Sie {count} Felder, um fortzufahren.",
            createFailed: "Das Angebot konnte nicht erstellt werden.",
            saveFailed: "Das Angebot konnte in diesem Browser nicht gespeichert werden.",
        },
        list: {
            empty: "Sie haben in diesem Browser noch keine Angebote.",
            protocol: "Referenz {protocol}",
            products: "Produkte: {list}",
            createdAt: "Erstellt am ",
            schedule: "Technischen Besuch buchen",
            scheduleAria: "Technischen Besuch für Angebot {protocol} buchen",
            remove: "Löschen",
            removeAria: "Angebot {protocol} löschen",
            pagerLabel: "Seiten der Angebotsliste",
            previous: "Zurück",
            next: "Weiter",
            page: "Seite {page} von {total}",
        },
        created: {
            title: "Angebot erstellt",
            summary:
                "Referenz {protocol}: {what}. Das Angebot wird nur in diesem Browser gespeichert.",
            what: "{request}, {units} in {city}/{state}",
        },
    },
    booking: {
        formatLocale: "de-DE",
        serviceFallback: "Leistung",
        serviceTypes: {
            instalacao: { label: "Installation der Temperaturmessung" },
            assistencia: { label: "Technischer Kundendienst" },
            "visita-tecnica": { label: "Technischer Besuch" },
        },
        validation: {
            serviceId: "Wählen Sie die Art der Leistung.",
            serviceOnlyInContext: "Diese Leistung kann nur über ein Angebot gebucht werden.",
            dateRequired: "Wählen Sie ein Datum.",
            dateInvalid: "Ungültiges Datum.",
            dateTooSoon: "Wählen Sie ein Datum ab morgen.",
            dateClosedDay: "Wir sind nur von Montag bis Freitag für Sie da.",
            dateTooFar: "Termine können bis zu {days} Tage im Voraus gebucht werden.",
            timeRequired: "Wählen Sie eine Uhrzeit.",
            slotTaken: "Diese Uhrzeit ist nicht mehr verfügbar. Wählen Sie eine andere.",
            saveFailed: "Der Termin konnte in diesem Browser nicht gespeichert werden.",
        },
        form: {
            select: "Auswählen...",
            chooseDate: "Wählen Sie zuerst das Datum",
            chooseServiceAndDate: "Wählen Sie zuerst die Leistung und das Datum",
            noSlots: "An diesem Datum sind keine Uhrzeiten verfügbar",
            slot: "{start} bis {end} Uhr",
            hiddenFieldError:
                "Die Kontaktdaten aus dem Angebot wurden für die Terminbuchung nicht akzeptiert. Erstellen Sie das Angebot erneut.",
            contextTitle: "Technischen Besuch buchen",
            contextLabel: "Zum Angebot",
            contextLocation: "{units} in {city}/{state}",
            missingQuote:
                "Wir haben dieses Angebot in diesem Browser nicht gefunden. Unten können Sie eine normale Buchung vornehmen.",
        },
        list: {
            empty: "Sie haben in diesem Browser noch keine Termine.",
            quoteReference: "Zum Angebot {protocol}",
            quoteMissing: "Zu einem Angebot, das nicht mehr in diesem Browser vorhanden ist",
            timeRange: ", {start} bis {end} Uhr",
            cancel: "Stornieren",
            cancelAria: "{service} am {date} um {start} Uhr stornieren",
        },
        created: {
            title: "Termin gespeichert",
            summary:
                "{service}: {date}, {start} bis {end} Uhr. Der Termin wird nur in diesem Browser gespeichert.",
        },
    },
};
