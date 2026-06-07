import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import type { ProjectDto } from "../../models/project/ProjectType";
import type { TagDto } from "../../models/tags/TagType";
import type { WatcherDto } from "../../models/watchers/WatcherType";
import type { TaskDto } from "../../models/tasks/TaskType";

import { TaskStatus } from "../../models/tasks/TaskStatus";

import { projectApi } from "../../api_services/projects/ProjectApiService";
import { projectTagApi } from "../../api_services/projects/project_tag/ProjectTagApiService"; 
import { projectWatcherApi } from "../../api_services/projects/project_watcher/ProjectWatcherApiService"; 
import { taskApi } from "../../api_services/tasks/TaskApiService";

export function useProjectDetails(initialProjectId?: number) {
  const params = useParams();
  const projectId = initialProjectId ?? Number(params.projectId);

  const [project, setProject] = useState<ProjectDto>();
  const [tags, setTags] = useState<TagDto[]>([]);
  const [watchers, setWatchers] = useState<WatcherDto[]>([]);
  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectId || isNaN(projectId)) return;

    projectApi.getProjectDetails(projectId)
      .then(res => {
        setError("");

        if (!res.success) {
          setError(res.message);
          return;
        }

        setProject(res.data![0]);
        setTasks(res.data![1]);
        setTags(res.data![2]);
        setWatchers(res.data![3]);
      })
      .catch(() => {
        setError("Failed to get project details");
      });

  }, [projectId]);


  const handleProjectClose = (update: ProjectDto) => {
    if (update.id !== -1) {
      setProject(update);
    }
  };

  const handleTagClose = (added: TagDto) => {
    if (added.id !== -1) setTags(prev => [...prev, added]);
  };

  const handleTagDelete = async (tagId: number) => {
    const res = await projectTagApi.deleteTag(projectId, tagId);

    setError("");

    if (!res.success) {
      setError(res.message);
      return;
    }

    setTags(prev => prev.filter(t => t.id !== tagId));
  };

  const handleWatcherClose = (added: WatcherDto) => {
    if (added.projectId !== -1) {setWatchers(prev => [...prev, added]);}
  };

  const handleWatcherRemove = async (username: string) => {
    const res = await projectWatcherApi.deleteWatcher(projectId, username);

    setError("");

    if (!res.success) {
      setError(res.message);
      return;
    }

    setWatchers(prev => prev.filter(w => w.username !== username));
  };

  const handleTaskClose = (added: TaskDto) => {
    if (added) { setTasks(prev => [...prev, added]);}
  };

  const handleTaskPatch = async (id: number, status: TaskStatus) => {
    const res = await taskApi.patchTask(id, status);

    setError("");

    if (!res.success) {
      setError(res.message);
      return;
    }

    setTasks(prev => prev.map(task => task.id === id ? { ...task, status } : task));
  };

  const handleTaskDelete = async (id: number) => {
    const res = await taskApi.deleteTask(id);

    setError(""); 

    if (!res.success) {
      setError(res.message);
      return;
    }

    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleTaskUpdate = (update: TaskDto) => {
    if (update.id !== -1) {
      console.log(update);
      setTasks(prev => prev.map(task => task.id === update.id? update: task));
    }
  };

  const findAnyTask = (tasks: TaskDto[], status: TaskStatus) => {
    return tasks.some(t => t.status === status);
  };

  return {
    projectId,

    project,
    tags,
    watchers,
    tasks,
    error,
    setError,

    handleProjectClose,

    handleTagClose,
    handleTagDelete,

    handleWatcherClose,
    handleWatcherRemove,

    handleTaskClose,
    handleTaskPatch,
    handleTaskDelete,
    handleTaskUpdate,
    findAnyTask,
  };
}