/**
 * Company master data. Used by the imprint, privacy notice, footer, structured data and the contact form.
 * Values marked `null` are not known yet: the imprint shows them as "pending".
 */
export const company = {
  name: "Grounded Intelligence",
  shortName: "GI",
  /** Legal form. An Einzelunternehmen in the Firmenbuch must show "e.U." (§ 14 UGB). */
  legalForm: "e.U." as string | null,
  owner: "Christoph Wolfgang Spörk, BSc MSc",
  street: "Klostermanngasse 9/H3",
  postalCode: "1230",
  city: "Wien",
  country: "Österreich",
  countryCode: "AT",
  email: "office@grounded-intelligence.eu",
  domain: "grounded-intelligence.eu",
  /** Firmenbuchnummer, e.g. "FN 123456a". */
  companyRegisterNumber: null as string | null,
  companyRegisterCourt: "Handelsgericht Wien",
  /** UID-Nummer, e.g. "ATU12345678". */
  vatId: null as string | null,
  /** Gewerbe (trade licence), e.g. "Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik". */
  trade: "Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik",
  supervisoryAuthority: "Magistratisches Bezirksamt für den 23. Bezirk",
  chamber: "Wirtschaftskammer Wien, Fachgruppe Unternehmensberatung, Buchhaltung und Informationstechnologie (UBIT)",
  /** Company profiles. Used in the footer and as sameAs in the structured data. */
  profiles: {
    linkedin: "https://www.linkedin.com/company/grounded-intelligence-eu/",
  },
  /** The founder's personal profiles. */
  links: {
    linkedin: "https://www.linkedin.com/in/christoph-sp%C3%B6rk/",
    github: "https://github.com/DarwinsBuddy",
  },
} as const;

export function legalName(): string {
  return company.legalForm ? `${company.name} ${company.legalForm}` : company.name;
}

export function postalAddressLines(): string[] {
  return [company.street, `${company.postalCode} ${company.city}`, company.country];
}
