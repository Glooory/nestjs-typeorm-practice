import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Version,
} from "@nestjs/common";
import { ApiStandardResponse } from "src/common/decorators/api-standard-response.decorator";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { NotEmptyPipe } from "src/pipes/not-empty.pipe";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateTaskDto } from "./dto/create-task.dto";
import { FilterTaskDto } from "./dto/filter-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { Task } from "./task.entity";
import { TasksService } from "./tasks.service";

@Controller("tasks")
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @ApiStandardResponse(Task, { isPaginated: true })
  @Version("1")
  @Get()
  getTasks(@GetUser() user: User, @Query() filterTaskDto: FilterTaskDto) {
    return this.tasksService.getTasks(user, filterTaskDto);
  }

  @ApiStandardResponse(Task, { status: 201 })
  @Version("1")
  @Post()
  createTask(
    @Body() createTaskDto: CreateTaskDto,
    @GetUser() user: User,
  ): Promise<Task> {
    return this.tasksService.createTask(createTaskDto, user);
  }

  @ApiStandardResponse(Task)
  @Version("1")
  @Get("/:id")
  getTask(
    @Param("id", ParseIntPipe) id: number,
    @GetUser() user: User,
  ): Promise<Task> {
    return this.tasksService.getTask(id, user);
  }

  @ApiStandardResponse(Task)
  @Version("1")
  @Patch("/:id")
  updateTask(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) updateTaskDto: UpdateTaskDto,
    @GetUser() user: User,
  ) {
    return this.tasksService.updateTask(id, updateTaskDto, user);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Delete("/:id")
  deleteTask(
    @Param("id", ParseIntPipe) id: number,
    @GetUser() user: User,
  ): Promise<DeleteResponseDto> {
    return this.tasksService.deleteTask(id, user);
  }
}
