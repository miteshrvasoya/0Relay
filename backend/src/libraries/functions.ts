export const ResponseFunction = {
    success: (data: any, message: string = "Success") => {
        return {
            status: "success",
            message,
            data,
        };
    },
    error: (message: string = "Error", data: any = null) => {
        return {
            status: "error",
            message,
            data,
        };
    },
}