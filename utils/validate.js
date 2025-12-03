export function validateFields(requiredKeys, fields){
    // Handle case where fields is undefined or null
    // if (!fields || typeof fields !== 'object') {
    //     return {
    //         valid: false,
    //         missing: requiredKeys
    //     };
    // }
    
    const missing = requiredKeys.filter((key)=> {
        const value = fields[key];
        return (value === undefined || value === null || typeof value === 'string' && value.trim() === "" || (Array.isArray(value) && value.length === 0 ));

    });
    if (missing > 0 ){
        return {
            valid: false,
            missing
        }
    }
    else{
        return {
            valid: true,
            missing: []
        }
    }
}
// export function validateFields(requiredKeys, fields){
//     const valueCounter = 0;
//     const missing = requiredKeys.filter((key)=> {
//         const value = fields[key];
//         if(value === undefined || value === null || typeof value === 'string' && value.trim() === "" || (Array.isArray(value) && value.length === 0 )){
//             valueCounter += 1 ;
//         }
//         return (value === undefined || value === null || typeof value === 'string' && value.trim() === "" || (Array.isArray(value) && value.length === 0 ));
//     });
//     if ( valueCounter > 1 ){
//         return {
//             valid: false,
//             missing
//         }
//     }
//     else{
//         return {
//             valid: true,
//             missing: []
//         }
//     }
// }