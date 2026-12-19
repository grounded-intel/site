/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_POSTHOG_KEY?: string;
  readonly VITE_POSTHOG_HOST?: string;
  /** Endpoint that relays the contact form by e-mail. Default: FormSubmit AJAX endpoint for the office address. */
  readonly VITE_CONTACT_ENDPOINT?: string;
  /** Optional public access key for the relay (for example Web3Forms). Sent as `access_key`. */
  readonly VITE_CONTACT_ACCESS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
