import { Injectable, NotFoundException } from "@nestjs/common";
import { User } from "src/users/user.entity";
import { DataSource, Repository } from "typeorm";
import { CreateTaskDto } from "./dto/create-task.dto";
import { Task } from "./task.entity";
import { TaskStatus } from "./task.status";

@Injectable()
export class TasksRepository extends Repository<Task> {
  constructor(private dataSource: DataSource) {
    super(Task, dataSource.createEntityManager());
  }

  async getTasks(user: User) {
    return this.find({ where: { user: { id: user.id } } });
  }

  async createTask(createTask: CreateTaskDto, user: User) {
    const { title, content } = createTask;
    const task: Task = await this.save(
      this.create({
        title,
        content,
        status: TaskStatus.Open,
        user,
      }),
    );

    return task;
  }

  async getTask(id: number, user: User): Promise<Task> {
    const task = await this.findOne({ where: { id, user: { id: user.id } } });

    if (!task) {
      throw new NotFoundException();
    }

    return task;
  }
}
