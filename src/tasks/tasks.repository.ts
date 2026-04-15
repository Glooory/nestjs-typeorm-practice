import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { isNil } from "lodash";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import {
  DEFAULT_PAGINATION_PAGE,
  DEFAULT_PAGINATION_PAGE_SIZE,
} from "src/constants/pagination";
import { User } from "src/users/user.entity";
import { getPaginationOffset } from "src/utils";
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

  async getTasks(
    user: User,
    filterTaskDto?: FilterTaskDto,
  ): Promise<PaginationResponseDto<Task>> {
    const {
      search: search,
      status,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = filterTaskDto || {};

    const query = this.createQueryBuilder("task");

    query.andWhere({ user: { id: user.id } });

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where("task.title ILIKE :keyword", {
            keyword: `%${search}%`,
          }).orWhere("task.content ILIKE :keyword", {
            keyword: `%${search}%`,
          });
        }),
      );
    }

    if (!isNil(status)) {
      query.andWhere("task.status = :status", { status });
    }

    try {
      const [tasks, total] = await query
        .orderBy("task.id")
        .offset(getPaginationOffset(page, pageSize))
        .limit(pageSize)
        .getManyAndCount();

      return new PaginationResponseDto(page, pageSize, total, tasks);
    } catch {
      this.logger.error(
        `Failed to retrieve tasks with User: ${user.id}, Filter: ${JSON.stringify(filterTaskDto)}`,
      );
      throw new InternalServerErrorException();
    }
  }

  async createTask(createTask: CreateTaskDto, user: User): Promise<Task> {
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
      throw new NotFoundException(`Task with id: ${id} not found.`);
    }

    return task;
  }
}
