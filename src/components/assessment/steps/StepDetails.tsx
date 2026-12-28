import { useCallback, useEffect, useRef } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, Info } from "lucide-react";
import { detailsSchema, type Details } from "@/schemas/assessment";
import { assessmentFormCopy } from "@/data/content";
import { FORM_STAGE_COUNT, useAssessment } from "@/context/AssessmentContext";
import {
  FormField,
  TextInput,
  NumberInput,
  PhoneInput,
  SelectField,
} from "@/components/assessment/fields";

/**
 * Form values type — mirrors the schema fields but uses
 * raw input types (string for age) since react-hook-form
 * operates on input values, not Zod-transformed output.
 */
interface DetailsFormValues {
  fullName: string;
  age: number;
  guardianName?: string | undefined;
  gender: "female" | "male" | "other" | "prefer_not_to_say";
  email: string;
  phone: string;
  city: string;
  referralSource?: string | undefined;
  selectedSymptoms?: string[] | undefined;
  programInterest?: string | undefined;
}

/* ─── Options ─── */
const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

const REFERRAL_OPTIONS = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "google_search", label: "Google search" },
  { value: "referred_friend_family", label: "Referred by a friend or family" },
  { value: "referred_doctor", label: "Referred by a doctor" },
  { value: "youtube", label: "YouTube" },
  { value: "other", label: "Other" },
];

/* ─── Title-case helper ─── */
function toTitleCase(str: string): string {
  return str.toLowerCase().replace(/(?:^|\s|-)\S/g, (match) => match.toUpperCase());
}

/* ─── Component ─── */
export default function StepDetails() {
  const { data, updateSection, markStepComplete, goToStep } = useAssessment();
  const formRef = useRef<HTMLFormElement>(null);
  const errorAnnouncerRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    setFocus,
    getValues,
    watch,
  } = useForm<DetailsFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(detailsSchema) as any,
    mode: "onBlur",
    defaultValues: {
      fullName: (data.details.fullName as string) ?? "",
      age: (data.details.age as number | undefined) ?? (undefined as unknown as number),
      guardianName: (data.details.guardianName as string | undefined) ?? "",
      gender:
        (data.details.gender as DetailsFormValues["gender"] | undefined) ??
        (undefined as unknown as DetailsFormValues["gender"]),
      email: (data.details.email as string) ?? "",
      phone: (data.details.phone as string) ?? "",
      city: (data.details.city as string) ?? "",
      referralSource: (data.details.referralSource as string) ?? "",
    },
  });

  /* ─── On-blur normalisations ─── */
  const normaliseFullName = useCallback(() => {
    const val = getValues("fullName");
    if (val) setValue("fullName", toTitleCase(val.trim()));
  }, [getValues, setValue]);

  const normaliseEmail = useCallback(() => {
    const val = getValues("email");
    if (val) setValue("email", val.trim().toLowerCase());
  }, [getValues, setValue]);

  const normalisePhone = useCallback(() => {
    const val = getValues("phone");
    if (val) {
      const digits = val.replace(/\D/g, "");
      setValue("phone", digits.slice(-10));
    }
  }, [getValues, setValue]);

  /* ─── Submit handler ─── */
  const onSubmit = useCallback(
    async (formData: DetailsFormValues) => {
      updateSection("details", {
        ...formData,
        preferredMode: "online",
      } as unknown as Partial<Details>);
      await markStepComplete("details");
      goToStep("health");
    },
    [updateSection, markStepComplete, goToStep],
  );

  /* ─── Error handler (focus first invalid field) ─── */
  const onError = useCallback(
    (fieldErrors: FieldErrors<DetailsFormValues>) => {
      const errorKeys = Object.keys(fieldErrors) as (keyof DetailsFormValues)[];
      const errorCount = errorKeys.length;

      if (errorCount > 0 && errorKeys[0]) {
        // Focus the first errored field
        try {
          setFocus(errorKeys[0]);
        } catch {
          // Some fields (like radio) may not be focusable via setFocus
          const el = formRef.current?.querySelector(
            `[name="${errorKeys[0]}"]`,
          ) as HTMLElement | null;
          el?.focus();
        }

        // Scroll into view with offset
        const fieldEl = formRef.current?.querySelector(
          `[name="${errorKeys[0]}"]`,
        ) as HTMLElement | null;
        if (fieldEl) {
          const wrapper = fieldEl.closest(".af-field") as HTMLElement | null;
          (wrapper ?? fieldEl).scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }

        // Announce error count
        if (errorAnnouncerRef.current) {
          errorAnnouncerRef.current.textContent = `${errorCount} ${errorCount === 1 ? "field has" : "fields have"} errors. Please review and correct them.`;
        }
      }
    },
    [setFocus],
  );

  const ageValue = watch("age");
  const isMinor = typeof ageValue === "number" && !Number.isNaN(ageValue) && ageValue < 18;

  /* ─── Registration helpers with blur normalisers ─── */
  const fullNameReg = register("fullName", { onBlur: normaliseFullName });
  const emailReg = register("email", { onBlur: normaliseEmail });
  const phoneReg = register("phone", { onBlur: normalisePhone });

  return (
    <>
      {/* ─── Heading block ─── */}
      <div className="af-heading-block">
        {/* The step counter lives in <StepProgress> now — it was
            printing the step number twice on phones, once in the progress bar
            and once here. */}
        <span className="sr-only">Step 1 of {FORM_STAGE_COUNT}</span>
        <h2 className="af-title">Let's start with you.</h2>
        <p className="af-subtitle">
          Basic details so we know who we're speaking with and how to reach you. This takes about
          two minutes.
        </p>
      </div>

      {/* ─── Form card ─── */}
      <form
        ref={formRef}
        className="af-form-card"
        onSubmit={handleSubmit(onSubmit, onError)}
        noValidate
      >
        {/* ── About you ── */}
        <h3 className="af-group-heading">About you</h3>

        <FormField
          label="Full name"
          htmlFor="fullName"
          required
          error={errors.fullName?.message}
          errorId="fullName-error"
        >
          <TextInput
            id="fullName"
            placeholder="Your full name"
            autoComplete="name"
            enterKeyHint="next"
            hasError={!!errors.fullName}
            describedBy={errors.fullName ? "fullName-error" : undefined}
            {...fullNameReg}
          />
        </FormField>

        <div className="af-row">
          <FormField
            label="Age"
            htmlFor="age"
            required
            error={errors.age?.message}
            errorId="age-error"
            helper={assessmentFormCopy.ageNote}
            helperId="age-helper"
          >
            <NumberInput
              id="age"
              placeholder="e.g. 32"
              autoComplete="off"
              enterKeyHint="next"
              min={15}
              max={50}
              hasError={!!errors.age}
              describedBy={errors.age ? "age-error" : "age-helper"}
              {...register("age", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Gender"
            htmlFor="gender"
            required
            error={errors.gender?.message}
            errorId="gender-error"
          >
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <SelectField
                  id="gender"
                  placeholder="Select gender"
                  options={GENDER_OPTIONS}
                  hasError={!!errors.gender}
                  describedBy={errors.gender ? "gender-error" : undefined}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                />
              )}
            />
          </FormField>
        </div>

        {/* Under 18: the practice needs a parent or guardian involved. The
            field only appears when it applies, so nobody else is asked. */}
        {isMinor && (
          <div className="af-conditional-field">
            <div className="af-info-note" style={{ marginBottom: 18 }}>
              <Info aria-hidden="true" />
              <p>{assessmentFormCopy.guardianNote}</p>
            </div>
            <FormField
              label="Parent or guardian's full name"
              htmlFor="guardianName"
              required
              error={errors.guardianName?.message}
              errorId="guardianName-error"
            >
              <TextInput
                id="guardianName"
                placeholder="Name of the parent or guardian"
                autoComplete="off"
                hasError={!!errors.guardianName}
                describedBy={errors.guardianName ? "guardianName-error" : undefined}
                {...register("guardianName")}
              />
            </FormField>
          </div>
        )}

        {/* ── How we reach you ── */}
        <h3 className="af-group-heading">How we reach you</h3>

        <FormField
          label="Phone"
          htmlFor="phone"
          required
          helper="We'll confirm your consultation on this number."
          error={errors.phone?.message}
          errorId="phone-error"
          helperId="phone-helper"
        >
          <PhoneInput
            id="phone"
            placeholder="98765 43210"
            autoComplete="tel-national"
            enterKeyHint="next"
            hasError={!!errors.phone}
            describedBy={errors.phone ? "phone-error" : "phone-helper"}
            {...phoneReg}
          />
        </FormField>

        <FormField
          label="Email"
          htmlFor="email"
          required
          helper="Your plan and follow-ups are sent here."
          error={errors.email?.message}
          errorId="email-error"
          helperId="email-helper"
        >
          <TextInput
            id="email"
            type="email"
            inputMode="email"
            placeholder="you@example.com"
            autoComplete="email"
            enterKeyHint="next"
            hasError={!!errors.email}
            describedBy={errors.email ? "email-error" : "email-helper"}
            {...emailReg}
          />
        </FormField>

        {/* ── Where you are ── */}
        <h3 className="af-group-heading">Where you are</h3>

        <div className="af-half">
          <FormField
            label="City"
            htmlFor="city"
            required
            error={errors.city?.message}
            errorId="city-error"
          >
            <TextInput
              id="city"
              placeholder="Your city"
              autoComplete="address-level2"
              enterKeyHint="next"
              hasError={!!errors.city}
              describedBy={errors.city ? "city-error" : undefined}
              {...register("city")}
            />
          </FormField>
        </div>

        <FormField label="How did you hear about us?" htmlFor="referralSource">
          <Controller
            name="referralSource"
            control={control}
            render={({ field }) => {
              // "Other" is stored as `other:<free text>` so the select keeps a
              // stable value while the typed detail travels with it.
              const isOther = (field.value ?? "").startsWith("other");
              const otherText = isOther ? (field.value ?? "").replace(/^other:?/, "") : "";

              return (
                <>
                  <SelectField
                    id="referralSource"
                    placeholder="Select an option"
                    options={REFERRAL_OPTIONS}
                    value={isOther ? "other" : (field.value ?? "")}
                    onChange={(e) =>
                      field.onChange(e.target.value === "other" ? "other:" : e.target.value)
                    }
                    onBlur={field.onBlur}
                    enterKeyHint="done"
                  />

                  {isOther && (
                    <div className="af-referral-other">
                      <label className="af-label" htmlFor="referralSourceOther">
                        Tell us where you heard about us
                      </label>
                      <TextInput
                        id="referralSourceOther"
                        autoFocus
                        maxLength={80}
                        placeholder="e.g. a podcast, a health camp, a colleague"
                        value={otherText}
                        onChange={(e) => field.onChange(`other:${e.target.value}`)}
                        onBlur={field.onBlur}
                        enterKeyHint="done"
                      />
                    </div>
                  )}
                </>
              );
            }}
          />
        </FormField>

        {/* ── Footer ── */}
        <div className="af-footer">
          <button type="submit" className="af-submit-btn">
            Continue to Payment
            <ArrowRight aria-hidden="true" />
          </button>
          <p className="af-privacy-note">
            <Lock aria-hidden="true" />
            Your details are confidential and used only for your consultation.
          </p>
        </div>
      </form>

      {/* ─── Error announcer (a11y) ─── */}
      <div
        ref={errorAnnouncerRef}
        className="af-sr-only"
        aria-live="assertive"
        aria-atomic="true"
      />
    </>
  );
}
