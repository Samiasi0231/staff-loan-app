import { Controller, Get, Delete,Param,Query,Req,UseGuards, HttpCode,HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../../../../request/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../check/guards/jwt-roles.guard';
import { Roles } from '../../../../auth/decorators/roles.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class LoansController {
  constructor(private readonly loansService: LoansService) {}
  @Get('loans')
  getLoans(@Req() req: Request & { user: any }, @Query('status') status?: string) {
    const loans = this.loansService.findAll(req.user.role, status);
    return {
      success: true,
      count: loans.length,
      loans,
    };
  }
  @Get('loans/expired')
  getExpiredLoans() {
    const loans = this.loansService.findExpired();
    return {
      success: true,
      count: loans.length,
      loans,
    };
  }

  @Get('loans/:userEmail/get')
  getLoansByEmail(
    @Param('userEmail') userEmail: string,
    @Req() req: Request & { user: any },
  ) {
    return this.loansService.findByUserEmail(userEmail, req.user.role);
  }

  @Delete('loan/:loanId/delete')
  @UseGuards(RolesGuard)
  @Roles('superAdmin')
  @HttpCode(HttpStatus.OK)
  deleteLoan(@Param('loanId') loanId: string) {
    return this.loansService.delete(loanId);
  }
}