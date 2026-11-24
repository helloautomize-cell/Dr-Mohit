# Content for doctor review

One file per page, named after the page's web address. Each file has the English page first (`=== EN ===`) and the Punjabi page after it (`=== PA ===`).

How to review:
- Edit the words directly. Keep the lines that start with `#`, `##` and `###`, and anything in curly brackets like `{faq}` or `{lens}`: they tell the website how to lay the page out.
- `[CONFIRM: ...]` marks a fact only the doctor or hospital can confirm. Replace the whole marker with the right fact, or delete it and the sentence around it.
- `[TODO: ...]` marks something the hospital will send (numbers, testimonials).
- In the front matter at the top, change `approved: no` to `approved: yes` once the doctor signs off. Only then does the page show "Medically reviewed by".
- Keep the English and Punjabi parts in step: the same sections, in the same order, with the same number of questions or cards.

After approval, the edited files go back into this folder and the website is rebuilt from them. The text is not changed after approval except to apply the doctor's edits.

| File | Page |
|---|---|
| cataract.md | /eye-care/cataract/ |
| lasik-surgery.md | /eye-care/lasik-surgery/ |
| diabetic-retinopathy.md | /eye-care/diabetic-retinopathy/ |
| glaucoma.md | /eye-care/glaucoma/ |
| cornea.md | /eye-care/cornea/ |
| paediatric-ophthalmology.md | /eye-care/paediatric-ophthalmology/ |
| international-patients.md | /international-patients/ |
| insurance-and-tpa.md | /insurance-and-tpa/ and the homepage insurance band |
| careers.md | /careers/ |
| patient-feedback.md | /patient-feedback/ |
| bmi-calculator.md | /bmi-calculator/ |
| testimonials.md | Testimonials section on /media/ |
| about-facilities.md | "Inside the hospital" section on /about/ |

Adding testimonials: in testimonials.md, under "What our patients say", add one `###` line per patient with the name and town (for example `### Gurdev Singh, Rampura Phul`), and the patient's words on the lines below it. Add the same entries, translated, in the Punjabi part. Only publish words the patient has agreed in writing to share.
