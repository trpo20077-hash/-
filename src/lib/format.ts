const nf = new Intl.NumberFormat("en-US");
export const iqd = (n: number) => `${nf.format(n)} د.ع`;
export const num = (n: number) => nf.format(n);
