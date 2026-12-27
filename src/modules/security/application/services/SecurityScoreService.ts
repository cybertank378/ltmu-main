import type { EvaluateSecurityScoreUseCase } from "@/modules/security/application/usecases/EvaluateSecurityScoreUseCase";
import type { SecurityScoreResponseDTO } from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";

export class SecurityScoreService {
  private readonly evaluateScoreUseCase: EvaluateSecurityScoreUseCase;

  public constructor(evaluateScoreUseCase: EvaluateSecurityScoreUseCase) {
    this.evaluateScoreUseCase = evaluateScoreUseCase;
  }

  public getScore(targetUrl: string): Promise<SecurityScoreResponseDTO> {
    return this.evaluateScoreUseCase.execute(targetUrl);
  }
}
