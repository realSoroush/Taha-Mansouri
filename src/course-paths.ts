import course from './customer-objections.json';
import video from './customer-segmentation.json';

export const coursePurchaseApi = '/api/course-purchase/';
export const coursesPath = '/courses/';
export const coursePath = coursesPath + course.slug + '/';
export const courseReturnPath = coursePath + 'return/';
export const segmentationPath = coursesPath + video.slug + '/';
export const segmentationReturnPath = segmentationPath + 'return/';
