import { BrowserPersistence } from "./simplePersistence";

export function convertCamelCaseToWords(camelCaseString: string) {
  return camelCaseString
    ?.replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, function (str) {
      return str.toUpperCase();
    });
}
export const storage = new BrowserPersistence();
export const handleLoutUser = (): void => {
  storage.clear();
  if (typeof window !== "undefined") {
    window.location.href = "/";
  }
};