(() => {
  "use strict";

  const form = document.querySelector("#contact-details-form");
  const results = document.querySelector("#contact-form-results");

  if (!form || !results) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  const clearButton = form.querySelector(".clear-form-button");
  const requiredFields = Array.from(form.querySelectorAll("[required]"));
  const touchedFields = new Set();
  const phoneField = form.elements.phone;

  function getErrorMessage(field) {
    const value = field.value.trim();

    if (!value) {
      return "This field is required.";
    }

    if (field.name === "firstName" || field.name === "lastName") {
      return /^\p{L}+$/u.test(value) ? "" : "Use letters only.";
    }

    if (field.type === "email" && field.validity.typeMismatch) {
      return "Enter a valid email address.";
    }

    if (field.name === "phone" && !/^\+370 6\d{2} \d{5}$/.test(value)) {
      return "Enter 8 digits for a Lithuanian mobile number starting with 6.";
    }

    if (field.tagName === "SELECT") {
      const rating = Number(value);
      if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
        return "Choose a rating from 1 to 10.";
      }
    }

    return "";
  }

  function updateFieldValidation(field) {
    const error = getErrorMessage(field);
    const errorElement = document.getElementById(`${field.id}-error`);
    const shouldShowError = touchedFields.has(field);

    field.classList.toggle("is-invalid", shouldShowError && Boolean(error));
    field.setAttribute("aria-invalid", shouldShowError && error ? "true" : "false");
    errorElement.textContent = shouldShowError ? error : "";

    return !error;
  }

  function updateFormValidation() {
    const formIsValid = requiredFields
      .map(updateFieldValidation)
      .every(Boolean);
    submitButton.disabled = !formIsValid;
  }

  function formatPhoneNumber() {
    const rawValue = phoneField.value;
    let digits = rawValue.replace(/\D/g, "");

    if (rawValue.trim().startsWith("+370") && digits.startsWith("370")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("00370") && digits.length > 8) {
      digits = digits.slice(5);
    } else if (digits.startsWith("370") && digits.length > 8) {
      digits = digits.slice(3);
    } else if (digits.startsWith("86") && digits.length === 9) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 8);
    phoneField.value = digits
      ? `+370 ${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3)}` : ""}`
      : "";
  }

  function appendResultLine(container, label, value) {
    const line = document.createElement("p");
    const labelElement = document.createElement("strong");
    labelElement.textContent = `${label}: `;
    line.append(labelElement, document.createTextNode(value));
    container.append(line);
  }

  requiredFields.forEach((field) => {
    field.addEventListener("input", () => {
      touchedFields.add(field);
      if (field === phoneField) {
        formatPhoneNumber();
      }
      updateFormValidation();
    });

    field.addEventListener("change", () => {
      touchedFields.add(field);
      updateFormValidation();
    });

    field.addEventListener("blur", () => {
      touchedFields.add(field);
      updateFormValidation();
    });
  });

  phoneField.addEventListener("beforeinput", (event) => {
    if (event.inputType.startsWith("insert") && event.data && /\D/.test(event.data)) {
      event.preventDefault();
    }
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    results.replaceChildren();
    touchedFields.clear();
    requiredFields.forEach((field) => {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
      document.getElementById(`${field.id}-error`).textContent = "";
    });
    updateFormValidation();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    requiredFields.forEach((field) => touchedFields.add(field));
    updateFormValidation();
    if (submitButton.disabled) {
      return;
    }

    const formData = new FormData(form);
    const formValues = Object.fromEntries(formData.entries());
    const ratings = [
      Number(formValues.technicalSkillsRating),
      Number(formValues.communicationRating),
      Number(formValues.overallRating)
    ];
    const averageRating = ratings.reduce((total, rating) => total + rating, 0) / ratings.length;
    const submission = {
      ...formValues,
      averageRating: Number(averageRating.toFixed(2))
    };

    console.log(submission);

    results.replaceChildren();
    appendResultLine(results, "First name", submission.firstName);
    appendResultLine(results, "Last name", submission.lastName);
    appendResultLine(results, "Email address", submission.email);
    appendResultLine(results, "Phone number", submission.phone);
    appendResultLine(results, "Address", submission.address);
    appendResultLine(results, "Technical skills rating", formValues.technicalSkillsRating);
    appendResultLine(results, "Communication rating", formValues.communicationRating);
    appendResultLine(results, "Overall profile rating", formValues.overallRating);
    appendResultLine(
      results,
      `${submission.firstName} ${submission.lastName}`,
      submission.averageRating.toFixed(2)
    );
  });

  updateFormValidation();
})();
