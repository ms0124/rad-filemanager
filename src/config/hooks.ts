import { useQuery, useMutation, useInfiniteQuery } from 'react-query';
import { queryClient, PAGE_SIZE } from './config';
import * as api from './api';
import { useContext, useState, useEffect } from 'react';
import { Context } from '../store';
import { objectToQueryString, getParamsFromUrl } from '../utils/';
// eslint-disable-next-line no-unused-vars
import { ChildrenPage, ChildrenResponse } from './types';

// با arrayResponseFormat=true پاسخ result به آرایه تبدیل می‌شود و list/breadcrumb
// در result[0] قرار می‌گیرند. این تابع همان‌جا داده را به شکل قبلی نرمال می‌کند
// تا بقیه‌ی کامپوننت‌ها به ساختار آرایه‌ای وابسته نشوند.
const normalizeChildrenPage = (raw: ChildrenResponse): ChildrenPage => {
  const rawResult: any = raw?.result;
  let payload: any;

  if (Array.isArray(rawResult)) {
    payload =
      rawResult[0] && ('list' in rawResult[0] || 'breadcrumb' in rawResult[0])
        ? rawResult[0]
        : { list: rawResult, breadcrumb: [] };
  } else {
    payload = rawResult;
  }

  return {
    count: raw?.count ?? payload?.count ?? 0,
    result: {
      list: Array.isArray(payload?.list) ? payload.list : [],
      breadcrumb: Array.isArray(payload?.breadcrumb) ? payload.breadcrumb : []
    }
  };
};

/************************************* */
/********* get Header ***************/
/************************************* */

export const getHeader = (inHeaders: boolean = true) => {
  const { header } = useContext(Context);
  if (inHeaders) {
    return {
      headers: {
        // common: {
        'Client-Id': `${header.clientId}`,
        'Access-Token': `${header.accessToken}`
        // }
      }
    };
  }
  return {
    // common: {
    'Client-Id': `${header.clientId}`,
    'Access-Token': `${header.accessToken}`
    // }
  };
};

export const useGetBaseDir = () => {
  return useQuery('baseDir', () => api.getBaseDir);
};

export const useGetFileDetails = (hash: string) => {
  return useQuery(['folderContent', hash], ({ queryKey }) =>
    api.getFileDetails(queryKey[1])
  );
};

export const useGetFolderContentChildren = (
  hash: string,
  baseParams: {
    size?: number;
    offset?: number;
    order?: string;
    desc?: boolean;
  } = {}
) => {
  return useInfiniteQuery(
    ['folderContentChildren', hash],
    ({ pageParam = baseParams, queryKey }) => {
      return api
        .getFolderContentChildren({
          hash: queryKey[1],
          query: objectToQueryString({
            ...pageParam,
            streamStatus: true,
            arrayResponseFormat: true
          })
        })
        .then(normalizeChildrenPage);
    },
    {
      getNextPageParam: (lastPage, allPages) => {
        const total = lastPage?.count ? lastPage?.count : 0;
        let page = allPages.length === 0 ? 1 : allPages.length;
        const offset = PAGE_SIZE * page;
        if (offset >= total) {
          return undefined;
        }

        return {
          ...baseParams,
          size: PAGE_SIZE,
          offset
        };
      },
      cacheTime: 0
    }
  );
};

export const useGetUserStorage = () => {
  return useQuery(
    ['userStorage'],
    () => api.getUserStorage(),
    { enabled: false } // disable this query from automatically running
  );
};

export const useCreateNewFolder = () => {
  return useMutation({
    mutationFn: (variables: { name: string; parentHash: string }) =>
      api.createNewFolder({ ...variables }),
    onSuccess: (data, variables, context) => {
      const { parentHash } = variables;
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', parentHash]
      });
    }
  });
};

export const useDeleteFileAndFolder = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hashes: string[] | undefined }) =>
      api.deleteFileAndFolder({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useRenameFileAndFolder = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hash: string | undefined; newName: string }) =>
      api.renameFileAndFolder({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useCopy = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hash: string; destFolderHash: string }) =>
      api.copy({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useCopyMulti = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hashes: string[]; destFolderHash: string }) =>
      api.copyMulti({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useCut = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hash: string; destFolderHash: string }) =>
      api.cut({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useCutMulti = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hashes: string[]; destFolderHash: string }) =>
      api.cutMulti({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useArchiveList = (
  baseParams: {
    size?: number;
    offset?: number;
    order?: string;
    desc?: boolean;
  } = {}
) => {
  return useInfiniteQuery(
    ['archiveList'],
    ({ pageParam = baseParams }) => {
      return api.getArchiveList({
        query: objectToQueryString(pageParam)
      });
    },
    {
      getNextPageParam: (lastPage, allPages) => {
        const total = lastPage?.count ? lastPage?.count : 0;
        let page = allPages.length === 0 ? 1 : allPages.length;
        const offset = PAGE_SIZE * page;
        if (offset >= total) {
          return undefined;
        }
        return {
          ...baseParams,
          size: PAGE_SIZE,
          offset
        };
      },
      cacheTime: 0
    }
  );
};

export const useArchiveDelete = (folderHash) => {
  return useMutation({
    mutationFn: (variables: string) => api.archiveDelete({ variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['archiveList']
      });
    }
  });
};
export const useArchiveRestor = (folderHash) => {
  return useMutation({
    mutationFn: (variables: string) => api.archiveRestore({ variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['archiveList']
      });
    }
  });
};

export const useSearchList = (
  query: string,
  options: { enabled?: boolean } = {}
) => {
  return useQuery(
    ['searchList', { query }],
    // `signal` is consumed on purpose: react-query only aborts in-flight
    // requests when the query function reads it.
    ({ queryKey, signal }) =>
      api.search({ ...(queryKey[1] as { query: string }), signal }),
    { enabled: options.enabled !== false }
  );
};

export const useUploadLink = (query: string) => {
  return useQuery(
    ['uploadLink', query],
    ({ queryKey }) => api.uploadLink(queryKey[1]),
    { enabled: false }
  );
};

export const useStreamPrepare = (variables) => {
  return useMutation({
    mutationFn: (variables: { hash: string; qualities }) =>
      api.streamPrepare({ ...variables })
    // onSuccess: (_, variables) => {
    //   queryClient.refetchQueries({
    //     queryKey: ['folderContentChildren', folderHash]
    //   });
    // }
  });
};

export const useDebounce = (value, delay, initialValue = value) => {
  const [debouncedValue, setDebouncedValue] = useState(initialValue);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useDetailShare = (hash: string) => {
  return useQuery(['detailShare', { hash }], ({ queryKey }) =>
    api.detailShare(queryKey[1])
  );
};

export const useAddShare = () => {
  return useMutation({
    mutationFn: (variables: {
      hash: string;
      identity: string;
      params: object;
    }) => api.addShare({ ...variables }),
    onSuccess: (_, variables) => {
      console.log('success');
      // queryClient.refetchQueries({
      //   queryKey: ['folderContentChildren', folderHash]
      // });
    }
  });
};

export const useDeleteShare = () => {
  return useMutation({
    mutationFn: (variables: {
      hash: string;
      identity: string;
      params: object;
    }) => api.deleteShare({ ...variables }),
    onSuccess: (_, variables) => {
      // queryClient.refetchQueries({
      //   queryKey: ['folderContentChildren', folderHash]
      // });
    }
  });
};

export const useAddPublic = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hash: string; params: object }) =>
      api.addPublic({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export const useRemovePublic = (folderHash) => {
  return useMutation({
    mutationFn: (variables: { hash: string }) =>
      api.removePublic({ ...variables }),
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: ['folderContentChildren', folderHash]
      });
    }
  });
};

export function useOnClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}
