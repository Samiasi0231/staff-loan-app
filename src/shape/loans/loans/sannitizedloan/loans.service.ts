import { Injectable, NotFoundException } from '@nestjs/common';
import { Loan, SanitizedLoan } from '../../../loans/loan.interface';
import * as loansData from '../../../data/loans.json';

@Injectable()
export class LoansService {
  private readonly loans: Loan[] = loansData as Loan[];
  private sanitizeForRole(loan: Loan, role: string): SanitizedLoan {
    const canViewTotalLoan = role === 'admin' || role === 'superAdmin';
    const { totalLoan, ...applicantWithoutTotal } = loan.applicant;
    return {
      ...loan,
      applicant: canViewTotalLoan
        ? { ...loan.applicant }
        : applicantWithoutTotal,
    };
  }

  findAll(role: string, status?: string): SanitizedLoan[] {
    let results = this.loans;

    if (status) {
      results = results.filter(
        (loan) => loan.status.toLowerCase() === status.toLowerCase(),
      );
    }

    return results.map((loan) => this.sanitizeForRole(loan, role));
  }

  findByUserEmail(
    email: string,
    role: string,
  ): { loans: SanitizedLoan[] } {
    const userLoans = this.loans.filter(
      (loan) => loan.applicant.email.toLowerCase() === email.toLowerCase(),
    );

    return {
      loans: userLoans.map((loan) => this.sanitizeForRole(loan, role)),
    };
  }

  findExpired(): Loan[] {
    const now = new Date();
    return this.loans.filter((loan) => new Date(loan.maturityDate) < now);
  }

  delete(loanId: string): { success: boolean; message: string } {
    const index = this.loans.findIndex((loan) => loan.id === loanId);

    if (index === -1) {
      throw new NotFoundException(`Loan with ID "${loanId}" does not exist.`);
    }

    this.loans.splice(index, 1);

    return {
      success: true,
      message: `Loan "${loanId}" has been permanently deleted.`,
    };
  }
}