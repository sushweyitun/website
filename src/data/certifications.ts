export interface Certification {
  name: string;
  year: number;
  /**
   * AWS certifications expire after three years. Validity of the 2023 AWS
   * certification is unverified, so it is presented as "earned", never "active".
   */
  note?: string;
}

export const certifications: Certification[] = [
  { name: 'AWS Certified Cloud Practitioner', year: 2023, note: 'earned' },
  { name: 'Fundamental Information Technology Engineer Examination (FE)', year: 2017 },
  { name: 'Information Technology Passport Examination (IP)', year: 2016 },
];
