import bs from 'bootstrap/dist/css/bootstrap.min.css';

import RightClick from './rightClick/index';
import { instance } from '../config/config';
import axios, { AxiosResponse } from 'axios';
import { toast } from 'react-toastify';
export { Loading } from './loading/index';

export const getBs = () => {
  return bs || {};
};

interface IParams {
  newName?: string;
  headers?: null;
  message?: string;
}

// A request aborted on purpose (e.g. react-query cancelling a stale search)
// is not an error the user should ever see.
const isCanceledRequest = (error: any): boolean =>
  !!error &&
  (axios.isCancel(error) ||
    error.code === 'ERR_CANCELED' ||
    error.name === 'CanceledError');

export const httpRequest = (
  url,
  { message = '', headers = null, ...params }: IParams = {},
  method = 'GET',
  config: { signal?: AbortSignal } = {}
) => {
  let instancRequest: Promise<AxiosResponse<any, any>>;
  switch (method.toUpperCase()) {
    case 'DELETE':
      instancRequest = instance.delete(url, { params, ...config });
      break;
    case 'POST':
      instancRequest = instance.post(url, params, config);
      break;
    case 'PUT':
      instancRequest = instance.put(url, params, config);
      break;
    // case "PATCH":
    //   return instance.patch(url, data);
    //   break;
    default: // GET Request
      instancRequest = instance.get<any>(url, { params, ...config });
  }
  return instancRequest
    .then((res) => {
      resultServ(res, message);
      return res.data;
    })
    .catch((err) => {
      // cancelled requests stay silent (no toast) and reject so that the caller
      // (react-query) can treat them as an abort rather than a failure
      if (isCanceledRequest(err)) {
        return Promise.reject(err);
      }
      resultServ(err, message);
      return err?.data;
    });
};

const resultServ = (res, message) => {
  const data = res && res.data;
  if (!data) return;
  if (data.hasError) {
    data.message.map((item) => toast.error(item));
  } else if (message) {
    toast.success(message);
  }
};

const brifStr = (str: string = '', length: number = 20): string => {
  return str.length >= length ? str.substr(0, length) + ' ...' : str;
};

const formatBytes = (bytes: number, decimals: number = 2): string => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))}  ${sizes[i]}`;
};

const objectToQueryString = (obj: any): string => {
  return '?' + new URLSearchParams(obj).toString();
};
type a = string | number | boolean;

const serializeUrl = (urlParameters) => {
  const output = Object.entries(urlParameters).map(
    ([key, value]: [string, string | string[]], index) => {
      if (Array.isArray(value)) {
        let arrToUrl = index === 0 ? '?' : '';
        value.forEach((item, i) => {
          arrToUrl += `${key}[]=${encodeURIComponent(item)}`;
          if (value.length > i + 1) arrToUrl += '&';
        });
        return arrToUrl;
      }
      return `${index === 0 ? '?' : ''}${key}=${encodeURIComponent(value)}`;
    }
  );
  return output.join('&');
};

const getThumbnailUrl = (hash, isSandbox) =>
  isSandbox
    ? `https://podspace.sandpod.ir/api/files/${hash}/thumbnail`
    : `https://podspace.pod.ir/api/files/${hash}/thumbnail`;

const getFileUrl = (hash, isSandbox) =>
  isSandbox
    ? `https://podspace.sandpod.ir/api/files/${hash}`
    : `https://podspace.pod.ir/api/files/${hash}`;

const isPermitted = (userPermissions, permissions, operator = 'AND') => {
  let isPermitted = false;

  let permissionsLength = permissions.length;
  if (userPermissions.length === 1 && userPermissions[0] === 'full') {
    return true;
  }
  for (const permission of userPermissions) {
    if (permissions.find((item) => item === permission)) {
      if (operator === 'OR') {
        return true;
      }
      permissionsLength--;
    }
    if (permissionsLength === 0) {
      isPermitted = true;
      break;
    }
  }

  return isPermitted;
};


const isStreamed = (item?: { streamStatus?: unknown }): boolean => {
  const streamStatus: any = item?.streamStatus;
  if (
    streamStatus === null ||
    streamStatus === undefined ||
    streamStatus === ''
  ) {
    return false;
  }
  if (Array.isArray(streamStatus)) return streamStatus.length > 0;
  if (typeof streamStatus === 'object') {
    return Object.keys(streamStatus).length > 0;
  }
  return !!streamStatus;
};

const getViewport  = () => {
  const width = Math.max(
    document.documentElement.clientWidth,
    window.innerWidth || 0
  )
  if (width <= 576) return 'xs'
  if (width <= 768) return 'sm'
  if (width <= 992) return 'md'
  if (width <= 1200) return 'lg'
  if (width <= 1400) return 'xl'
  return 'xxl'
}

const getParamsFromUrl = (url) => {
  url = decodeURI(url);
  if (typeof url === 'string') {
      let params = url.split('?');
      let eachParamsArr = params[1].split('&');
      let obj = {};
      if (eachParamsArr && eachParamsArr.length) {
          eachParamsArr.map(param => {
              let keyValuePair = param.split('=')
              let key = keyValuePair[0];
              let value = keyValuePair[1];
              obj[key] = value;
          })
      }
      return obj;
  }
  return {}
}
export {
  isPermitted,
  isStreamed,
  RightClick,
  formatBytes,
  brifStr,
  objectToQueryString,
  serializeUrl,
  getThumbnailUrl,
  getFileUrl,
  getViewport,
  getParamsFromUrl
};
