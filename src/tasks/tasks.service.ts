import { Injectable } from "@nestjs/common";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { User } from "src/users/user.entity";
import { CreateTaskDto } from "./dto/create-task.dto";
import { FilterTaskDto } from "./dto/filter-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { Task } from "./task.entity";
import { TasksRepository } from "./tasks.repository";

@Injectable()
export class TasksService {
  constructor(private tasksRepository: TasksRepository) {}

  async createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    return this.tasksRepository.createTask(createTaskDto, user);
  }

  async getTasks(
    user: User,
    filterTaskDto: FilterTaskDto,
  ): Promise<PaginationResponseDto<Task>> {
    return this.tasksRepository.getTasks(user, filterTaskDto);
  }

  async getTask(id: number, user: User) {
    return this.tasksRepository.getTask(id, user);
  }

  async updateTask(
    id: number,
    updateTaskDto: UpdateTaskDto,
    user: User,
  ): Promise<Task> {
    const task = await this.getTask(id, user);

    Object.assign(task, updateTaskDto);

    return this.tasksRepository.save(task);
  }

  async deleteTask(id: number, user: User): Promise<DeleteResponseDto> {
    const task = await this.getTask(id, user);

    await this.tasksRepository.delete(task);

    return new DeleteResponseDto(id);
  }
}
