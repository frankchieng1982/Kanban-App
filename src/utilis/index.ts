import {
  AppState,
  IBoard,
  IColumn,
  IProfile,
  ISubTask,
  ITask,
} from "types";
const data: IBoard[] = [];
export const loadState = () => {
  const initialState: AppState = {
    board: data,
    active: data.find((item: IBoard, index: number) => index === 0)!,
    profile: { id: "", name: "", email: "" },
  };

  try {
    const serializedState = localStorage.getItem("kanban");
    if (serializedState === null) {
      return initialState;
    }
    return JSON.parse(serializedState).boarddata;
  } catch (err) {
    return undefined;
  }
};

export const saveState = (state: any) => {
  try {
    const serializesState = JSON.stringify(state);
    localStorage.setItem("kanban", serializesState);
  } catch (err) {
    return err;
  }
};

export const checkDuplicatedBoard = (values: IBoard, board: IBoard[]) => {
  return board.some((el: IBoard) => el.name === values.name);
};

export const checkDuplicatedColumn = () => {};

export const checkDuplicatedTask = (values: ITask, active: IBoard) => {
  let foundTask;
  active.columns.find((item) =>
    item.name === values.status
      ? item.tasks.find((t: ITask) =>
          t.title === values.title ? (foundTask = t) : null
        )
      : null
  );
  return foundTask !== undefined ? true : false;
};

export const colorSelection = () => {
  const randomNumber = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomNumber}`;
};

export const colorMarker = [
  "#FFEB3B",
  "#44c3c3",
  "#03A9F4",
  "#8bc34a",
  "#ed8936",
  "#9c27b0",
  "#8bc34a",
  "#3b61ff",
  "#03A9F4",
];
export const taskColorMarker = [
  // "#FFEB3B",
  // "#44c3c3",
  // "#03A9F4",
  // "#8bc34a",
  // "#ed8936",
  // "#9c27b0",
  // "#8bc34a",
  // "#3b61ff",
  // "#03A9F4",
  " #ed8936",
  "#48bb78",
  "#9c27b0",
  "#3b61ff",
  "#ed8936",
  "#44c3c3",
  "#9c27b0",
  "#ff380b",
  "#03A9F4",
  "#8bc34a",
];

const isString = (value: unknown): value is string => typeof value === "string";

const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";

const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

const validateSubTask = (subTask: unknown): subTask is ISubTask => {
  if (!subTask || typeof subTask !== "object") return false;
  const st = subTask as Record<string, unknown>;
  return isString(st.id) && isString(st.title) && isBoolean(st.isCompleted);
};

const validateTask = (task: unknown): task is ITask => {
  if (!task || typeof task !== "object") return false;
  const t = task as Record<string, unknown>;
  return (
    isString(t.id) &&
    isString(t.title) &&
    isString(t.description) &&
    isString(t.status) &&
    isArray(t.subtasks) &&
    t.subtasks.every(validateSubTask)
  );
};

const validateColumn = (column: unknown): column is IColumn => {
  if (!column || typeof column !== "object") return false;
  const c = column as Record<string, unknown>;
  return (
    isString(c.id) &&
    isString(c.name) &&
    isArray(c.tasks) &&
    c.tasks.every(validateTask)
  );
};

const validateBoard = (board: unknown): board is IBoard => {
  if (!board || typeof board !== "object") return false;
  const b = board as Record<string, unknown>;
  return (
    isString(b.id) &&
    isString(b.name) &&
    isArray(b.columns) &&
    b.columns.every(validateColumn)
  );
};

const validateProfile = (profile: unknown): profile is IProfile => {
  if (!profile || typeof profile !== "object") return false;
  const p = profile as Record<string, unknown>;
  return isString(p.id) && isString(p.name) && isString(p.email);
};

export const validateImportData = (
  data: unknown
): { valid: boolean; error?: string; data?: AppState } => {
  try {
    if (!data || typeof data !== "object") {
      return { valid: false, error: "数据格式错误：期望一个对象" };
    }

    const parsed = data as Record<string, unknown>;

    if (!("boarddata" in parsed)) {
      return { valid: false, error: "数据格式错误：缺少 boarddata 属性" };
    }

    const boardData = parsed.boarddata as Record<string, unknown>;

    if (!isArray(boardData.board)) {
      return { valid: false, error: "数据格式错误：board 应该是一个数组" };
    }

    if (!boardData.board.every(validateBoard)) {
      return { valid: false, error: "数据格式错误：board 数组中的项格式不正确" };
    }

    if (!validateBoard(boardData.active)) {
      return { valid: false, error: "数据格式错误：active 看板格式不正确" };
    }

    if (!validateProfile(boardData.profile)) {
      return { valid: false, error: "数据格式错误：profile 格式不正确" };
    }

    return {
      valid: true,
      data: {
        board: boardData.board as IBoard[],
        active: boardData.active as IBoard,
        profile: boardData.profile as IProfile,
      },
    };
  } catch (error) {
    return {
      valid: false,
      error: `数据验证失败：${error instanceof Error ? error.message : "未知错误"}`,
    };
  }
};

export const exportData = (): string => {
  const data = localStorage.getItem("kanban");
  return data || "{}";
};
