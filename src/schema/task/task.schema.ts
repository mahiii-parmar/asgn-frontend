// import * as Yup from 'yup';
// import { TASK_PRIORITIES, TASK_STATUSES } from '@/constants/dashboard.constants';

// const priorityValues = TASK_PRIORITIES.map((item) => item.value);
// const statusValues = TASK_STATUSES.map((item) => item.value);

// export const taskSchema = Yup.object({
//   title: Yup.string().trim().required('Task title is required'),
//   description: Yup.string().trim().default(''),
//   priority: Yup.string()
//     .oneOf(priorityValues, 'Select a valid priority')
//     .required('Priority is required'),
//   status: Yup.string()
//     .oneOf(statusValues, 'Select a valid status')
//     .required('Status is required'),
//   dueDate: Yup.string().required('Due date is required'),
//   assignee: Yup.string().trim().required('Assignee is required'),
//   department: Yup.string().trim().default(''),
// });

// export type TaskFormValues = Yup.InferType<typeof taskSchema>;
