import { handleActions } from 'redux-actions';
import axios from 'axios';

import { config } from '../config';

const ACTION_GET = 'user.get',
  ACTION_GET_SUCCESS = 'user.get.success',
  ACTION_GET_FAILED = 'user.get.failed',
  ROTATE = 'user.rotate',
  ROTATE_SUCCESS = 'user.rotate.success',
  ROTATE_FAILED = 'user.rotate.failed';

//ACTIONS
export function getAction() {
  return (dispatch) => {
    dispatch({ type: ACTION_GET });

    axios
      .get(`${config.STATS_HOST}/users`, {
        headers: {
          'jwt-token': window.localStorage.getItem('token') ?? '',
        },
      })
      .then((res) => {
        dispatch({
          type: ACTION_GET_SUCCESS,
          data: res.data,
        });
      })
      .catch((e) => {
        dispatch({
          type: ACTION_GET_FAILED,
          error: e.response?.data?.error || 'Unable to load user.',
        });
      });
  };
}

export function rotateStreamKey() {
  return async (dispatch, getState) => {
    const user = getData(getState()).user;
    if (!user || getRotation(getState()) === 'pending') return;

    dispatch({ type: ROTATE });

    try {
      const res = await axios.post<{ streamKey: string }>(
        `${config.STATS_HOST}/users/stream-key/rotate`,
        {},
        {
          headers: {
            'jwt-token': window.localStorage.getItem('token') ?? '',
          },
        },
      );
      if (getData(getState()).user === user) {
        dispatch({ type: ROTATE_SUCCESS, streamKey: res.data.streamKey });
      }
    } catch (e) {
      if (getData(getState()).user === user) {
        dispatch({ type: ROTATE_FAILED });
      }
    }
  };
}

//REDUCER
const initialState = {
  error: null,
  data: {},
  rotation: null,
};

const reducer = handleActions(
  {
    [ACTION_GET]: () => initialState,
    [ROTATE]: (state) => ({ ...state, rotation: 'pending' }),
    [ROTATE_SUCCESS]: (state, action) => ({
      ...state,
      rotation: 'success',
      data: {
        ...state.data,
        user: { ...state.data.user, streamKey: action.streamKey },
      },
    }),
    [ROTATE_FAILED]: (state) => ({ ...state, rotation: 'failed' }),
    [ACTION_GET_SUCCESS]: (state, action) => {
      return {
        ...state,
        data: action.data,
        error: null,
      };
    },
    [ACTION_GET_FAILED]: (state, action) => {
      return {
        ...state,
        error: action.error,
      };
    },
  },
  initialState,
);

export default reducer;

//SELECTORS
export const getError = (state) => state.user.error;
export const getData = (state) => state.user.data;
export const getRotation = (state) => state.user.rotation;
