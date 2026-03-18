export interface Applicant {
  name: string;
  email: string;
  telephone: string;
  totalLoan: string;
}

export interface Loan {
  id: string;
  amount: string;
  maturityDate: string;
  status: string;
  applicant: Applicant;
  createdAt: string;
}

export type SanitizedApplicant = Omit<Applicant, 'totalLoan'> &
  Partial<Pick<Applicant, 'totalLoan'>>;

export interface SanitizedLoan extends Omit<Loan, 'applicant'> {
  applicant: SanitizedApplicant;
}