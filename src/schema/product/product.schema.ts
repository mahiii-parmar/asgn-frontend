import * as Yup from 'yup';

export const createProductSchema = Yup.object({
    productName: Yup.string().required('Product name is required'),
    size: Yup.array().of(Yup.string().required()).min(1, 'At least one size is required').required('Size is required')
});