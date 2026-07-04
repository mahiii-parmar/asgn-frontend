// import * as Yup from 'yup';
// // import { TIMEZONES } from '@/constants/organization.constants';

// const timezoneValues = TIMEZONES.map((item) => item.value);

// const logoUrlField = Yup.string()
//   .trim()
//   .transform((value) => (value === '' ? null : value))
//   .nullable()
//   .test('is-url-or-empty', 'Enter a valid URL', (value) => !value || Yup.string().url().isValidSync(value))
//   .default(null);

// export const createOrganizationSchema = Yup.object({
//   name: Yup.string().trim().required('Organization name is required'),
//   logoUrl: logoUrlField,
//   timezone: Yup.string()
//     .oneOf(timezoneValues, 'Select a valid timezone')
//     .required('Timezone is required'),
// });

// export const updateOrganizationSchema = Yup.object({
//   name: Yup.string().trim().required('Organization name is required'),
//   logoUrl: logoUrlField,
//   timezone: Yup.string()
//     .oneOf(timezoneValues, 'Select a valid timezone')
//     .required('Timezone is required'),
// });

// export const workspaceSchema = Yup.object({
//   name: Yup.string().trim().required('Workspace name is required'),
// });

// export const teamSchema = Yup.object({
//   name: Yup.string().trim().required('Team name is required'),
//   leadUserId: Yup.string()
//     .nullable()
//     .transform((value) => (value === '' ? null : value))
//     .default(null),
// });

// export const departmentSchema = Yup.object({
//   name: Yup.string().trim().required('Department name is required'),
// });

// export type CreateOrganizationFormValues = Yup.InferType<typeof createOrganizationSchema>;
// export type UpdateOrganizationFormValues = Yup.InferType<typeof updateOrganizationSchema>;
// export type WorkspaceFormValues = Yup.InferType<typeof workspaceSchema>;
// export type TeamFormValues = Yup.InferType<typeof teamSchema>;
// export type DepartmentFormValues = Yup.InferType<typeof departmentSchema>;
