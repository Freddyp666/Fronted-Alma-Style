import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from "@angular/router";
import { AuthService } from '@auth/services/auth.service';
import { FormErrorLabelComponent } from "@shared/form-error-label/form-error-label.component";

@Component({
   selector: 'app-register-page',
   imports: [RouterLink, ReactiveFormsModule, FormErrorLabelComponent],
   templateUrl: './register-page.component.html',
})
export class RegisterPageComponent {


   fb = inject(FormBuilder);
   authService = inject(AuthService);
   hasError = signal(false);
   wasRegistered = signal(false);
   errorMessage = signal('');


   registerForm = this.fb.group({
      fname: ['', [Validators.required, Validators.minLength(4)]],
      lname: ['', [Validators.required, Validators.minLength(4)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
   });

   onSubmit() {
      if (this.registerForm.invalid) {
         this.hasError.set(true);
         setTimeout(() => {
            this.hasError.set(false);
         }, 2000)
         return;
      }


      const { fname, lname, email, password } = this.registerForm.value;
      const fullname = `${fname} ${lname}`.trim();

      this.authService.registerUser(fullname!, email!, password!).subscribe({
         next: () => {
            console.log('Register ok');
            this.wasRegistered.set(true);
            setTimeout(() => this.wasRegistered.set(false), 3000);
         },

         error: (error) => {
            console.log({ "ERRORO DEL BACKEND>>:": error })
            this.hasError.set(true);

            if (error.status == 400 && error.error?.message?.includes('already exists')) {
               this.errorMessage.set('The email is already registered');
            } else {
               this.errorMessage.set('Error registering. Please try again.');
            }

            setTimeout(() => {
               this.hasError.set(false);
            }, 3000);
         }
      });




   }




}
