import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { isNil } from "lodash-es";
import { User } from "src/users/user.entity";
import { Brackets, DataSource, Repository } from "typeorm";
import { CreateTaskDto } from "./dto/create-task.dto";
import { FilterTaskDto } from "./dto/filter-task.dto";
import { Task } from "./task.entity";
import { TaskStatus } from "./task.status";

@Injectable()
export class TasksRepository extends Repository<Task> {
  private logger = new Logger("TasksRepository", { timestamp: true });

  constructor(private dataSource: DataSource) {
    super(Task, dataSource.createEntityManager());
  }

  async getTasks(user: User, filterTaskDto: FilterTaskDto) {
    let { keyword, status } = filterTaskDto;
    keyword = !isNil(keyword) ? keyword?.trim() : "";

    const query = this.createQueryBuilder("task");

    query.andWhere({ user: { id: user.id } });

    if (!isNil(status)) {
      query.andWhere("task.status = :status", { status });
    }

    if (keyword) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where("task.title ILIKE :keyword", {
            keyword: `%${keyword}%`,
          }).orWhere("task.content ILIKE :keyword", {
            keyword: `%${keyword}%`,
          });
        }),
      );
    }

    try {
      const tasks = await query.getMany();
      return tasks;
    } catch {
      this.logger.error(
        `Failed to retrieve tasks with User: ${user.id}, Filter: ${JSON.stringify(filterTaskDto)}`,
      );
      throw new InternalServerErrorException();
    }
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
