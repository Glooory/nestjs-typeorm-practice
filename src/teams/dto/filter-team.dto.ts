import { PartialType } from "@nestjs/swagger";
import { CreateTeamDto } from "./create-team.dto";

export class FilterTeamDto extends PartialType(CreateTeamDto) {}
