class FormManager {
    formFieldInvalidClass = "form-field-invalid";
    formHasBeenInit = false;
    formElement = null;
    formFields = [];
    
    initForm(formElementId, submitCallback) {
        this.formElement = document.getElementById(formElementId);
        console.log(this.formElement);
        this.formFields = document.querySelectorAll("input[required], textarea[required], input[type='number']");
        this.initListeners(submitCallback);

        this.hasBeenInit = true;
    }

    initListeners(submitCallback) {
        // Listener for the submit event of the form
        this.formElement.addEventListener('submit', (event) => {
            event.preventDefault();
            let formValid = true;
            let errors = [];

            this.formFields.forEach(formField => {
                this.resetFormField(formField);
                if (!this.validateFormField(formField)) {
                    formValid = false;
                    errors.push(formField);
                }
            });

            if (formValid) { submitCallback(); }
            else {
                let firstErrorElement = document.querySelector(`label[for = ${errors[0].previousElementSibling.getAttribute("for")}]`);
                firstErrorElement.scrollIntoView({behavior: 'smooth'});
            }
        });
        // Listeners for the form fields
        this.formFields.forEach(formField => {
            formField.addEventListener("input", event => { this.formFieldChanged(event.target); });
        });
    }

    formFieldChanged(formField) {
        if (!this.hasBeenInit) { return }
        this.resetFormField(formField);
        this.validateFormField(formField);
    }

    validateFormField(formField) {
        if (!this.hasBeenInit) { return false }
        let isValid = formField.checkValidity();
        if (!isValid) {
            formField.classList.add(this.formFieldInvalidClass);
            formField.previousElementSibling.insertAdjacentHTML(
                "beforeend",
                `<p style="color: red; margin: 0px; margin-top: 5px;" title="An error has been made while filling the form: ${formField.validationMessage}">${formField.validationMessage}</p>`
            )
        }

        return isValid
    }

    resetFormField(formField) {
        if (!this.hasBeenInit) { return }

        let formFieldLabel = formField.previousElementSibling;
        formField.classList.remove(this.formFieldInvalidClass);
        while (formFieldLabel.firstElementChild) { formFieldLabel.removeChild(formFieldLabel.firstElementChild); }
    }
}

export const formManager = new FormManager();
