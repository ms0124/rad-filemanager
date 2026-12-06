import 'react-toastify/dist/ReactToastify.css';

import ReactDOM from 'react-dom';
import React, { useEffect, useState } from 'react';
import './sass/style.module.scss';
import App from './components/FileManager/index';
import { Context, AppContextInterface } from './store/index';
import { QueryClientProvider } from 'react-query';
import { queryClient, validExtensionList } from './config/config';
import { ToastContainer } from 'react-toastify';
import WithAxios from './utils/WithAxios';
import { OrderByTypes } from './config/types';
interface Props {
  clientId: string;
  accessToken: string;
  config: {
    height?: string;
  };
  permissions: string[];
  onSelect?: any;
  isSandbox: boolean;
  validExtension?: string[];
  dontShowArchive?: boolean;
  defaultDirectory?: string;
  multiValue?: boolean;
}

const FileManagerReact = ({ ...props }: Props) => {
  const [isList, setIsList] = useState<boolean>(true);
  const [breadCrumb, setBreadCrumb] = useState<[]>([]);
  const [currentHash, setCurrentHash] = useState<string>(
    props.defaultDirectory ? props.defaultDirectory : 'root'
  );
  const [multiValue, setMultiValue] = useState<boolean>(
    props.multiValue ? props.multiValue : true
  );
  const [itemHash, setItemHash] = useState<string>('');
  const [operationType, setOperationType] = useState<number | null>(null);
  const [currentTab, setCurrentTab] = useState<number>(1);
  const [searchText, setSearchText] = useState<string>('');
  const [permissions, setPermissions] = useState<string[]>(props.permissions);
  const [onSelect, setOnSelect] = useState(() => props.onSelect);
  const [isShowCheckbox, setIsShowCheckbox] = useState<boolean>(false);
  const [isSandbox, setIsSandbox] = useState<boolean>(props?.isSandbox);
  const [selectedItems, setSelectedItems] = useState<[]>([]);
  const [orderBy, setOrderBy] = useState<string>(OrderByTypes.Updated);
  const [desc, setDesc] = useState<boolean>(true);
  const [validExtension, setValidExtension] = useState<string[]>(
    props.validExtension ? props.validExtension : validExtensionList
  );
  const [config, setConfig] = useState<any>(props.config);
  const [header, setHeader] = useState<any>({
    clientId: props.clientId,
    accessToken: props.accessToken
  });
  const [dontShowArchive, setDontShowArchive] = useState<boolean>(
    props.dontShowArchive ? false : true
  );

  const [defaultDirectory, setDefaultDirectory] = useState<string>(
    props?.defaultDirectory ? props?.defaultDirectory : 'root'
  );

  const handleVisibilitychange = () => {
    if (document.hidden) {
      // tab is changed
    } else {
      // tab is active
      if (header?.accessToken !== props?.accessToken) {
        setHeader({
          clientId: props.clientId,
          accessToken: props.accessToken
        });
      }
    }
  };

  useEffect(() => {
    setHeader({ clientId: props.clientId, accessToken: props.accessToken });
  }, [props.accessToken]);
  useEffect(() => {
    setMultiValue(props.multiValue !== undefined ? props.multiValue : true);
  }, [props.multiValue]);

  useEffect(() => {
    setConfig(props.config);
  }, [props.config]);

  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilitychange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilitychange);
    };
  }, []);

  const defaultValues: AppContextInterface = {
    isList,
    setIsList,
    breadCrumb,
    setBreadCrumb,
    currentHash,
    setCurrentHash,
    itemHash,
    setItemHash,
    operationType,
    setOperationType,
    currentTab,
    setCurrentTab,
    searchText,
    setSearchText,
    isShowCheckbox,
    setIsShowCheckbox,
    permissions,
    config,
    header,
    onSelect,
    isSandbox,
    selectedItems,
    setSelectedItems,
    orderBy,
    setOrderBy,
    desc,
    setDesc,
    validExtension,
    dontShowArchive,
    defaultDirectory,
    multiValue
  };
  return (
    <Context.Provider value={defaultValues}>
      <QueryClientProvider client={queryClient}>
        {typeof document !== 'undefined' &&
          ReactDOM.createPortal(
            <ToastContainer
              position='bottom-left'
              style={{ zIndex: 200000 }}
              rtl
            />,
            document.body
          )}
        <WithAxios>
          <App />
        </WithAxios>
      </QueryClientProvider>
    </Context.Provider>
  );
};

function FileManager(props: any, elementId: any) {
  const [isList, setIsList] = useState<boolean>(true);
  const [breadCrumb, setBreadCrumb] = useState<[]>([]);
  const [currentHash, setCurrentHash] = useState<string>(
    props.defaultDirectory ? props.defaultDirectory : 'root'
  );
  const [itemHash, setItemHash] = useState<string>('');
  const [operationType, setOperationType] = useState<number | null>(null);
  const [currentTab, setCurrentTab] = useState<number>(1);
  const [searchText, setSearchText] = useState<string>('');
  const [permissions, setPermissions] = useState<string[]>(props.permissions);
  const [isShowCheckbox, setIsShowCheckbox] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<[]>([]);
  const [orderBy, setOrderBy] = useState<string>(OrderByTypes.Updated);
  const [desc, setDesc] = useState<boolean>(true);
  const [validExtension, setValidExtension] = useState<string[]>(
    props.validExtension ? props.validExtension : validExtensionList
  );
  const [multiValue, setMultiValue] = useState<boolean>(
    props.multiValue !== undefined ? props.multiValue : true
  );
  const [config, setConfig] = useState<any>(props.config);
  const [header, setHeader] = useState<any>({
    clientId: props.clientId,
    accessToken: props.accessToken
  });
  const [onSelect, setOnSelect] = useState(() => props.onSelect);
  const [isSandbox, setIsSandbox] = useState<boolean>(props?.isSandbox);
  const [dontShowArchive, setDontShowArchive] = useState<boolean>(
    props.dontShowArchive ? false : true
  );
  const [defaultDirectory, setDefaultDirectory] = useState<string>(
    props?.defaultDirectory ? props?.defaultDirectory : 'root'
  );

  useEffect(() => {
    setHeader({ clientId: props.clientId, accessToken: props.accessToken });
  }, [props.accessToken]);

  useEffect(() => {
    setConfig(props.config);
  }, [props?.config, props?.config?.height]);
  useEffect(() => {
    setMultiValue(props.multiValue !== undefined ? props.multiValue : true);
  }, [props.multiValue]);

  const defaultValues: AppContextInterface = {
    isList,
    setIsList,
    breadCrumb,
    setBreadCrumb,
    currentHash,
    setCurrentHash,
    itemHash,
    setItemHash,
    operationType,
    setOperationType,
    currentTab,
    setCurrentTab,
    searchText,
    setSearchText,
    isShowCheckbox,
    setIsShowCheckbox,
    permissions,
    config,
    header,
    onSelect,
    isSandbox,
    selectedItems,
    setSelectedItems,
    orderBy,
    setOrderBy,
    desc,
    setDesc,
    validExtension,
    dontShowArchive,
    defaultDirectory,
    multiValue
  };
  ReactDOM.render(
    <Context.Provider value={defaultValues}>
      <QueryClientProvider client={queryClient}>
        <WithAxios>
          <App {...props} />
        </WithAxios>
      </QueryClientProvider>
    </Context.Provider>,
    document.getElementById(elementId)
  );
}

(window as any).FileManager = FileManager;

export { FileManager, FileManagerReact };
